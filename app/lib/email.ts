import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_fallback_key');

export async function sendWelcomeEmail(email: string) {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not set. Skipping welcome email to:', email);
      return { success: false, error: 'RESEND_API_KEY not set' };
    }
    const data = await resend.emails.send({
      from: 'DEF BOT <noreply@yourdomain.com>',
      to: email,
      subject: 'Welcome to DEF BOT',
      html: `<div style="font-family:sans-serif;max-width:480px;margin:auto;background:#0B0F1A;color:#F1EFE8;padding:32px;border-radius:12px;">
      <h2 style="color:#CECBF6;">Welcome to DEF BOT ⚡</h2>
      <p>Your account is active. You get 7 free uses every 30 hours.</p>
      <a href="https://humanizerai.vercel.app/humanizer.html" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#378ADD;color:#042C53;border-radius:8px;text-decoration:none;font-weight:500;">Start Using DEF BOT →</a>
      <p style="margin-top:24px;font-size:12px;color:#888780;">You're receiving this because you signed up at humanizerai.vercel.app</p>
    </div>`
    });
    return { success: true, data };
  } catch (error) {
    console.error('Failed to send welcome email:', error);
    return { success: false, error };
  }
}

export async function sendPasswordResetEmail(email: string, resetLink: string) {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not set. Skipping password reset email to:', email);
      return { success: false, error: 'RESEND_API_KEY not set' };
    }
    const data = await resend.emails.send({
      from: 'DEF BOT <noreply@yourdomain.com>',
      to: email,
      subject: 'Reset your DEF BOT password',
      html: `<div style="font-family:sans-serif;max-width:480px;margin:auto;background:#0B0F1A;color:#F1EFE8;padding:32px;border-radius:12px;">
      <h2 style="color:#CECBF6;">Password Reset</h2>
      <p>Click below to reset your password. Link expires in 1 hour.</p>
      <a href="${resetLink}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#7F77DD;color:#0B0F1A;border-radius:8px;text-decoration:none;font-weight:500;">Reset Password →</a>
      <p style="margin-top:24px;font-size:12px;color:#888780;">If you didn't request this, ignore this email.</p>
    </div>`
    });
    return { success: true, data };
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    return { success: false, error };
  }
}

export async function sendPlanPurchaseEmail(email: string, plan: string, amount: string) {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not set. Skipping plan purchase email to:', email);
      return { success: false, error: 'RESEND_API_KEY not set' };
    }
    const data = await resend.emails.send({
      from: 'DEF BOT <noreply@yourdomain.com>',
      to: email,
      subject: `DEF BOT ${plan} — Payment Confirmed`,
      html: `<div style="font-family:sans-serif;max-width:480px;margin:auto;background:#0B0F1A;color:#F1EFE8;padding:32px;border-radius:12px;">
      <h2 style="color:#CECBF6;">Payment Confirmed ✓</h2>
      <p>Your <strong>${plan}</strong> plan is now active.</p>
      <p style="color:#888780;">Amount: ${amount}</p>
      <a href="https://humanizerai.vercel.app/humanizer.html" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#378ADD;color:#042C53;border-radius:8px;text-decoration:none;font-weight:500;">Use DEF BOT →</a>
    </div>`
    });
    return { success: true, data };
  } catch (error) {
    console.error('Failed to send plan purchase email:', error);
    return { success: false, error };
  }
}
