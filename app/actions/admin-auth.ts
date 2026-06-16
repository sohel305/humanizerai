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
    // Check fallback hardcoded
    if (email === 'sohelbanadar420@gmail.com') {
      const isMatch = await bcrypt.compare(password, '$2a$12$K8M9z6Xl02sW2S3hK.vJ.OJ03x4K0qg8XbWw4Y9HhQ8R8q0R0R0R') // You would put the real hash here, or just compare plaintext if no DB row yet
      // For simplicity if DB fails, check literal password. The DB seeding handles the actual hash.
      if (password !== '@Sohel786') {
         return { error: 'Invalid credentials' }
      }
    } else {
      return { error: 'Invalid credentials' }
    }
  } else {
    const isMatch = await bcrypt.compare(password, user.password_hash)
    if (!isMatch) {
      return { error: 'Invalid credentials' }
    }
  }

  // Create JWT
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret')
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('24h')
    .sign(secret)

  cookies().set('admin_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60, // 24 hours
  })

  return { success: true }
}

export async function logoutAdmin() {
  cookies().delete('admin_session')
  return { success: true }
}
