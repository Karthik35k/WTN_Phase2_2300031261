const nodemailer = require('nodemailer');
const config = require('./env');

let transporter = null;
if (config.EMAIL.host && config.EMAIL.user && config.EMAIL.pass) {
  transporter = nodemailer.createTransport({
    host: config.EMAIL.host,
    port: config.EMAIL.port,
    secure: config.EMAIL.secure,
    auth: {
      user: config.EMAIL.user,
      pass: config.EMAIL.pass,
    },
  });
}

const sendEmail = async ({ to, subject, title, message }) => {
  if (!to) return { sent: false, status: 'no-recipient' };
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f2744; color: #fff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px;">EstateHub <span style="color: #f97316;">Real Estate</span></h2>
      </div>
      <div style="padding: 24px; color: #1e293b;">
        <h3 style="margin-top: 0; color: #0f2744;">${title || subject}</h3>
        <p style="line-height: 1.6;">${message}</p>
        <p style="margin-top: 24px; font-size: 12px; color: #64748b;">This is an automated notification from Real Estate Property Management System.</p>
      </div>
    </div>
  `;

  if (!transporter) {
    console.log(`[NotificationService][Email Logged] To: ${to} | Subject: ${subject} | ${message}`);
    return { sent: true, status: 'logged-no-smtp' };
  }

  try {
    await transporter.sendMail({ from: config.EMAIL.from, to, subject, text: message, html });
    return { sent: true, status: 'sent' };
  } catch (err) {
    console.warn('[NotificationService] SMTP send failed:', err.message);
    return { sent: false, status: 'failed' };
  }
};

module.exports = { sendEmail };
