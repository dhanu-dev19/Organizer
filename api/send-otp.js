import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { adminAuth, adminDb } from './_lib/firebaseAdmin.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GOOGLE_APP_PASSWORD,
  },
});

const hashOtp = (otp, uid) =>
  crypto.createHash('sha256').update(`${uid}:${otp}`).digest('hex');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Missing auth token' });
    }

    const decoded = await adminAuth.verifyIdToken(token);
    const uid = decoded.uid;
    const email = decoded.email;

    if (!email) {
      return res.status(400).json({ error: 'User account has no email address' });
    }

    // Generate cryptographically secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashOtp(otp, uid);
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    await adminDb.collection('otp_codes').doc(uid).set({
      otpHash,
      expiresAt,
      attempts: 0,
      createdAt: Date.now(),
    });

    await transporter.sendMail({
      from: `"LinkStack" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `${otp} is your LinkStack verification code`,
      text: `Your LinkStack 6-digit verification code is:\n\n${otp}\n\nThis code expires in 10 minutes. If you didn't request this, you can ignore this email.`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 440px; margin: 0 auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;">
          <h2 style="color: #0f172a; margin: 0 0 8px; font-size: 20px;">Verify your login</h2>
          <p style="color: #475569; font-size: 14px; margin: 0 0 20px; line-height: 1.5;">
            Use the 6-digit code below to finish signing in to LinkStack:
          </p>
          <div style="background: #f8fafc; border: 1.5px dashed #93c5fd; border-radius: 12px; padding: 18px 12px; text-align: center;">
            <span style="font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #2563eb; -webkit-user-select: all; user-select: all; display: inline-block;">${otp}</span>
          </div>
          <p style="color: #64748b; font-size: 12px; text-align: center; margin: 12px 0 0;">
            Tap and hold (or double-click) the code above to copy it.
          </p>
          <p style="color: #94a3b8; font-size: 12px; margin: 20px 0 0; border-top: 1px solid #f1f5f9; padding-top: 14px;">
            This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    return res.status(200).json({ sent: true });
  } catch (err) {
    console.error('send-otp error:', err);
    return res.status(500).json({ error: 'Failed to send verification code' });
  }
}