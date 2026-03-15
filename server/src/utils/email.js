import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter;

async function createTransporter() {
  if (env.NODE_ENV === 'development' && (!env.EMAIL_USER || !env.EMAIL_PASS)) {
    // Determine Ethereal account, use it for local dev if real credentials aren't provided
    console.log('✉️  No SMTP credentials found. Creating Ethereal test account...');
    const testAccount = await nodemailer.createTestAccount();
    
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
  } else {
    // Use real SMTP credentials (e.g. Gmail App Password)
    transporter = nodemailer.createTransport({
      host: env.EMAIL_HOST,
      port: env.EMAIL_PORT,
      secure: env.EMAIL_PORT === 465, 
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      },
    });
  }
}

export async function sendEmail({ to, subject, text, html }) {
  if (!transporter) {
    await createTransporter();
  }

  const mailOptions = {
    from: `"MailCraft AI" <${env.EMAIL_USER || 'no-reply@mailcraft.ai'}>`,
    to,
    subject,
    text,
    html,
  };

  const info = await transporter.sendMail(mailOptions);

  console.log('Message sent: %s', info.messageId);
  
  if (info.messageId.includes('ethereal')) {
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  }

  return info;
}
