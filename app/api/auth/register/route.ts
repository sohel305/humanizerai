import { NextResponse } from 'next/server';
import { sendWelcomeEmail } from '@/app/lib/email';
import { createClient as createAdminClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    if (password) {
      const adminSupabase = createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
      );

      const { data: existingUser } = await adminSupabase.from('profiles').select('id').eq('email', email).maybeSingle();
      if (existingUser) {
        return NextResponse.json({ error: 'An account with this email already exists. Please log in instead.' }, { status: 400 });
      }

      const { data, error } = await adminSupabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (error) {
        if (
          error.message.toLowerCase().includes('already registered') ||
          error.message.toLowerCase().includes('already exists') ||
          error.message.toLowerCase().includes('duplicate') ||
          error.message.toLowerCase().includes('user already exists')
        ) {
          return NextResponse.json({ error: 'An account with this email already exists. Please log in instead.' }, { status: 400 });
        }
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      
      if (data.user) {
        await adminSupabase.from('profiles').upsert({
          id: data.user.id,
          email: data.user.email,
          is_admin: false,
          unlimited_access: false,
        }, { onConflict: 'id' });
      }
    }

    // Send welcome email using Resend
    const emailResult = await sendWelcomeEmail(email);

    return NextResponse.json({ success: true, emailResult });
  } catch (error: any) {
    console.error('Register API error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
