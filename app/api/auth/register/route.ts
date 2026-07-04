import { NextResponse } from 'next/server';
import { sendWelcomeEmail } from '@/app/lib/email';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // If password is provided, perform server-side signup via Supabase
    if (password) {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      
      // Ensure profile row exists
      if (data.user) {
        await supabase.from('profiles').upsert({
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
