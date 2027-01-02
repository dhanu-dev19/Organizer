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

const LINKSTACK_LOGO_SVG = `
<svg width="44" height="44" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LinkStack Logo">
  <defs>
    <linearGradient id="ls-bg" x1="15" y1="10" x2="105" y2="110" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B132B" />
      <stop offset="100%" stop-color="#050914" />
    </linearGradient>
    <linearGradient id="ls-purple-top" x1="30" y1="68" x2="90" y2="90" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#8B5CF6" />
      <stop offset="100%" stop-color="#6D28D9" />
    </linearGradient>
    <linearGradient id="ls-purple-edge" x1="26" y1="80" x2="94" y2="96" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#5B21B6" />
      <stop offset="100%" stop-color="#4C1D95" />
    </linearGradient>
    <linearGradient id="ls-blue-top" x1="30" y1="48" x2="90" y2="70" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="100%" stop-color="#0284C7" />
    </linearGradient>
    <linearGradient id="ls-blue-edge" x1="26" y1="60" x2="94" y2="76" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0369A1" />
      <stop offset="100%" stop-color="#1D4ED8" />
    </linearGradient>
    <linearGradient id="ls-white-top" x1="30" y1="24" x2="90" y2="52" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#E2E8F0" />
    </linearGradient>
    <linearGradient id="ls-white-edge" x1="26" y1="40" x2="94" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#CBD5E1" />
      <stop offset="100%" stop-color="#94A3B8" />
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="112" height="112" rx="28" fill="url(#ls-bg)" />
  <rect x="4.75" y="4.75" width="110.5" height="110.5" rx="27.25" stroke="rgba(255,255,255,0.08)" stroke-width="1.5" />
  <g>
    <path d="M27 81.5V85.5C27 87.3 28.1 88.9 29.8 89.7L56.5 102.1C58.7 103.1 61.3 103.1 63.5 102.1L90.2 89.7C91.9 88.9 93 87.3 93 85.5V81.5L60 96.5L27 81.5Z" fill="#020617" fill-opacity="0.45" />
    <path d="M27 77.5V82.5C27 84.3 28.1 85.9 29.8 86.7L56.5 99.1C58.7 100.1 61.3 100.1 63.5 99.1L90.2 86.7C91.9 85.9 93 84.3 93 82.5V77.5L60 92.5L27 77.5Z" fill="url(#ls-purple-edge)" />
    <path d="M56.5 61.9C58.7 60.9 61.3 60.9 63.5 61.9L90.2 74.3C93.6 75.9 93.6 80.6 90.2 82.2L63.5 94.6C61.3 95.6 58.7 95.6 56.5 94.6L29.8 82.2C26.4 80.6 26.4 75.9 29.8 74.3L56.5 61.9Z" fill="url(#ls-purple-top)" />
  </g>
  <g>
    <path d="M27 62.5V66.5C27 68.3 28.1 69.9 29.8 70.7L56.5 83.1C58.7 84.1 61.3 84.1 63.5 83.1L90.2 70.7C91.9 69.9 93 68.3 93 66.5V62.5L60 77.5L27 62.5Z" fill="#020617" fill-opacity="0.45" />
    <path d="M27 58.5V63.5C27 65.3 28.1 66.9 29.8 67.7L56.5 80.1C58.7 81.1 61.3 81.1 63.5 80.1L90.2 67.7C91.9 66.9 93 65.3 93 63.5V58.5L60 73.5L27 58.5Z" fill="url(#ls-blue-edge)" />
    <path d="M56.5 42.9C58.7 41.9 61.3 41.9 63.5 42.9L90.2 55.3C93.6 56.9 93.6 61.6 90.2 63.2L63.5 75.6C61.3 76.6 58.7 76.6 56.5 75.6L29.8 63.2C26.4 61.6 26.4 56.9 29.8 55.3L56.5 42.9Z" fill="url(#ls-blue-top)" />
  </g>
  <g>
    <path d="M27 43.5V47.5C27 49.3 28.1 50.9 29.8 51.7L56.5 64.1C58.7 65.1 61.3 65.1 63.5 64.1L90.2 51.7C91.9 50.9 93 49.3 93 47.5V43.5L60 58.5L27 43.5Z" fill="#020617" fill-opacity="0.45" />
    <path d="M27 39.5V44.5C27 46.3 28.1 47.9 29.8 48.7L56.5 61.1C58.7 62.1 61.3 62.1 63.5 61.1L90.2 48.7C91.9 47.9 93 46.3 93 44.5V39.5L60 54.5L27 39.5Z" fill="url(#ls-white-edge)" />
    <path d="M56.5 23.9C58.7 22.9 61.3 22.9 63.5 23.9L90.2 36.3C93.6 37.9 93.6 42.6 90.2 44.2L63.5 56.6C61.3 57.6 58.7 57.6 56.5 56.6L29.8 44.2C26.4 42.6 26.4 37.9 29.8 36.3L56.5 23.9Z" fill="url(#ls-white-top)" />
  </g>
</svg>
`;

const WEBO_LOGO_SVG = `
<svg width="150" height="48" viewBox="0 0 240 76" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="WebO - We Build. You Scale.">
  <defs>
    <linearGradient id="webo-ring" x1="158" y1="8" x2="218" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="48%" stop-color="#1D4ED8" />
      <stop offset="100%" stop-color="#0B132B" />
    </linearGradient>
    <linearGradient id="webo-text" x1="0" y1="10" x2="0" y2="50" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
  </defs>
  <text x="16" y="47" font-family="Arial, Helvetica, sans-serif" font-size="44" font-weight="900" letter-spacing="-1.5" fill="url(#webo-text)">Web</text>
  <g transform="translate(154, 4)">
    <circle cx="29" cy="29" r="24" stroke="url(#webo-ring)" stroke-width="8.5" fill="none" />
    <path d="M29 11L42 22L36 47H28L33 24L29 11Z" fill="url(#webo-ring)" />
    <path d="M12 40C20 44 26 43 32 39" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <text x="120" y="70" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="10.5" font-weight="700" letter-spacing="2.2" fill="#64748B">WE BUILD. YOU SCALE.</text>
</svg>
`;

const COPY_ICON_SVG = `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Copy code">
  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
</svg>
`;

const INSTAGRAM_ICON_SVG = `
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
</svg>
`;

const X_ICON_SVG = `
<svg width="15" height="15" viewBox="0 0 24 24" fill="#475569" xmlns="http://www.w3.org/2000/svg">
  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
</svg>
`;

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

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashOtp(otp, uid);
    const expiresAt = Date.now() + 10 * 60 * 1000;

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
      text: `Your LinkStack 6-digit verification code is:\n\n${otp}\n\nThis code expires in 10 minutes.\n\nTeam Webo\nInstagram: https://www.instagram.com/weborchestrator/\nX: https://x.com/web0rchestrator`,
      html: `
        <div style="background-color: #f1f5f9; padding: 32px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);">

            <!-- Top Header: LinkStack Logo -->
            <tr>
              <td style="background: linear-gradient(135deg, #0b132b 0%, #0f172a 100%); padding: 24px 28px; text-align: center;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                  <tr>
                    <td style="vertical-align: middle; padding-right: 12px;">
                      ${LINKSTACK_LOGO_SVG}
                    </td>
                    <td style="vertical-align: middle; text-align: left;">
                      <div style="font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.4px; line-height: 1.1;">LinkStack</div>
                      <div style="font-size: 11px; font-weight: 600; color: #94a3b8; letter-spacing: 1px; text-transform: uppercase; margin-top: 2px;">Secure Sign-In</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Body -->
            <tr>
              <td style="padding: 32px 28px 24px;">
                <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 800; color: #0f172a; text-align: center;">
                  Verify Your Email
                </h1>
                <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #475569; text-align: center;">
                  Use the 6-digit verification code below to complete your sign-in to LinkStack. This code expires in <strong style="color: #0f172a;">10 minutes</strong>.
                </p>

                <!-- OTP Box with Copy Icon -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; border: 1.5px dashed #93c5fd; border-radius: 14px;">
                  <tr>
                    <td style="padding: 20px 16px; text-align: center;">
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                        <tr>
                          <td style="vertical-align: middle; padding-right: 12px;">
                            <span style="font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-size: 32px; font-weight: 800; letter-spacing: 7px; color: #2563eb; -webkit-user-select: all; user-select: all; display: inline-block;">${otp}</span>
                          </td>
                          <td style="vertical-align: middle;" title="Copy OTP">
                            <span style="display: inline-block; background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 8px; line-height: 0;">
                              ${COPY_ICON_SVG}
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <p style="margin: 18px 0 0; font-size: 12.5px; line-height: 1.5; color: #94a3b8; text-align: center;">
                  If you didn't request this code, you can safely ignore this email.
                </p>
              </td>
            </tr>

            <!-- Divider -->
            <tr>
              <td style="padding: 0 28px;">
                <div style="height: 1px; background-color: #e2e8f0;"></div>
              </td>
            </tr>

            <!-- Footer: WebO SVG, Team Webo & Social Links -->
            <tr>
              <td style="padding: 22px 28px 26px; text-align: center; background-color: #f8fafc;">
                <div style="margin-bottom: 6px;">
                  ${WEBO_LOGO_SVG}
                </div>
                <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 14px;">
                  Team Webo
                </div>

                <!-- Social Icons -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                  <tr>
                    <td style="padding: 0 8px;">
                      <a href="https://www.instagram.com/weborchestrator/" target="_blank" rel="noopener noreferrer" style="display: inline-block; text-decoration: none; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 12px; font-size: 12px; font-weight: 600; color: #334155;">
                        <span style="vertical-align: middle; margin-right: 6px; display: inline-block; line-height: 0;">${INSTAGRAM_ICON_SVG}</span>
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </td>
                    <td style="padding: 0 8px;">
                      <a href="https://x.com/web0rchestrator" target="_blank" rel="noopener noreferrer" style="display: inline-block; text-decoration: none; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 12px; font-size: 12px; font-weight: 600; color: #334155;">
                        <span style="vertical-align: middle; margin-right: 6px; display: inline-block; line-height: 0;">${X_ICON_SVG}</span>
                        <span style="vertical-align: middle;">X (Twitter)</span>
                      </a>
                    </td>
                  </tr>
                </table>

                <p style="margin: 16px 0 0; font-size: 11px; color: #94a3b8;">
                  © ${new Date().getFullYear()} LinkStack · Powered by Team Webo
                </p>
              </td>
            </tr>
          </table>
        </div>
      `,
    });

    return res.status(200).json({ sent: true });
  } catch (err) {
    console.error('send-otp error:', err);
    return res.status(500).json({ error: 'Failed to send verification code' });
  }
}