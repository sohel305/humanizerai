'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

export async function loginAdmin(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  const supabase = await createClient()

  const { data: user, error } = await supabase
    .from('admin_users')
    .select('*')
    .eq('email', email)
    .single()

  if (error || !user) {
    // Fallback to environment variable configuration if DB lookup fails or before DB seeding.
    // Never hardcode security-relevant constants or hashes in source code.
    const fallbackHash = process.env.ADMIN_PASSWORD_HASH;
    const adminEmail = process.env.ADMIN_EMAIL;
    
    if (fallbackHash && adminEmail && email === adminEmail) {
      const isMatch = await bcrypt.compare(password, fallbackHash);
      if (!isMatch) {
        return { error: 'Invalid credentials' };
      }
    } else {
      return { error: 'Invalid credentials' };
    }
  } else {
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return { error: 'Invalid credentials' };
    }
  }

  // Create JWT
  const jwtSecretKey = process.env.JWT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!jwtSecretKey) {
    return { error: 'Server authentication misconfigured' };
  }
  const secret = new TextEncoder().encode(jwtSecretKey);
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('24h')
    .sign(secret);

  const cookieStore = await cookies()
  cookieStore.set('admin_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60, // 24 hours
  })

  return { success: true }
}

export async function logoutAdmin() {
  const cookieStore = await cookies()
  cookieStore.delete('admin_session')
  return { success: true }
}
