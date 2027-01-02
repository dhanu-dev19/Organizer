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
      subject: 'Your LinkStack Verification Code',
      text: `Your LinkStack 6-digit verification code is: ${otp}\n\nThis code expires in 10 minutes. If you didn't request this, you can ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 440px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #0f172a; margin-top: 0;">Verify your login</h2>
          <p style="color: #475569; font-size: 14px;">Use the 6-digit code below to finish signing in to LinkStack:</p>
          <div style="font-size: 32px; font-weight: 800; letter-spacing: 8px; text-align: center; padding: 16px; background: #f8fafc; border-radius: 10px; color: #2563eb; margin: 20px 0;">
            ${otp}
          </div>
          <p style="color: #64748b; font-size: 12px; margin-bottom: 0;">This code expires in 10 minutes.</p>
        </div>
      `,
    });

    return res.status(200).json({ sent: true });
  } catch (err) {
    console.error('send-otp error:', err);
    return res.status(500).json({ error: 'Failed to send verification code' });
  }
}