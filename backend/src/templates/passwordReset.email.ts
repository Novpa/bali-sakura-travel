import type { MailMessage } from '../lib/mailer.js';

interface PasswordResetEmailInput {
  to: string;
  firstName: string;
  resetUrl: string;
  expiresInMinutes: number;
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function passwordResetEmail({ to, firstName, resetUrl, expiresInMinutes }: PasswordResetEmailInput): MailMessage {
  const name = escapeHtml(firstName);

  return {
    to,
    subject: 'Reset your Bali Sakura Travel password',
    text: [
      `Hi ${firstName},`,
      '',
      'We received a request to reset your password. Open the link below to choose a new one:',
      resetUrl,
      '',
      `This link expires in ${expiresInMinutes} minutes. If you did not request this, you can safely ignore this email.`,
      '',
      'Bali Sakura Travel',
    ].join('\n'),
    html: `
<div style="font-family:Inter,Arial,sans-serif;background:#fdf2f6;padding:32px 16px;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;border:1px solid #fbd0e1;">
    <h1 style="margin:0 0 8px;font-size:20px;color:#1f2937;">Bali Sakura Travel</h1>
    <p style="color:#374151;font-size:15px;">Hi ${name},</p>
    <p style="color:#374151;font-size:15px;line-height:1.6;">
      We received a request to reset your password. Click the button below to choose a new one.
    </p>
    <p style="text-align:center;margin:28px 0;">
      <a href="${resetUrl}" style="background:#db2777;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:999px;font-weight:600;display:inline-block;">
        Reset password
      </a>
    </p>
    <p style="color:#6b7280;font-size:13px;line-height:1.6;">
      This link expires in ${expiresInMinutes} minutes. If you did not request a password reset, you can safely ignore this email.
    </p>
  </div>
</div>`,
  };
}
