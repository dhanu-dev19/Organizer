import crypto from 'crypto';
import { adminAuth, adminDb } from './_lib/firebaseAdmin.js';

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
    const { otp } = req.body || {};

    if (!otp || typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
      return res.status(400).json({ error: 'Please enter a valid 6-digit code' });
    }

    const docRef = adminDb.collection('otp_codes').doc(uid);
    const snap = await docRef.get();

    if (!snap.exists) {
      return res.status(400).json({ error: 'No active code found. Please request a new OTP.' });
    }

    const data = snap.data();

    if (Date.now() > data.expiresAt) {
      await docRef.delete();
      return res.status(400).json({ error: 'Code expired. Please request a new OTP.' });
    }

    if ((data.attempts || 0) >= 5) {
      await docRef.delete();
      return res.status(429).json({ error: 'Too many failed attempts. Please request a new OTP.' });
    }

    const expectedHash = hashOtp(otp.trim(), uid);
    if (expectedHash !== data.otpHash) {
      await docRef.update({ attempts: (data.attempts || 0) + 1 });
      return res.status(400).json({ error: 'Incorrect verification code.' });
    }

    await docRef.delete();
    return res.status(200).json({ verified: true });
  } catch (err) {
    console.error('verify-otp error:', err);
    return res.status(500).json({ error: 'Verification failed' });
  }
}