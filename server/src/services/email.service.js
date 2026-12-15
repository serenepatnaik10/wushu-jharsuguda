import { env } from '../config/env.js';

/**
 * Vendor-independent email adapter.
 * Supports Resend via REST API or safe console logging in local/dev environments.
 */
export async function sendEmail({ to, subject, text, html }) {
  if (!to || !subject) {
    throw new Error('Recipient and subject are required for email delivery.');
  }

  if (env.emailProvider === 'resend' && env.resendApiKey) {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.emailFrom,
        to: Array.isArray(to) ? to : [to],
        subject,
        text,
        html,
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Email delivery failed (${resp.status}): ${errText}`);
    }
    const data = await resp.json();
    return { delivered: true, provider: 'resend', id: data.id };
  }

  if (env.nodeEnv !== 'test') {
    console.info(`[EmailAdapter:console] To=${to} | Subject="${subject}"`);
  }
  return { delivered: true, provider: 'console', id: `console-${Date.now()}` };
}
