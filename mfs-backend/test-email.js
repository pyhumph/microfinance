import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

transporter
  .sendMail({
    from: `Test <${process.env.SMTP_USER}>`,
    to: "theknighttron@gmail.com",
    subject: "Test Email",
    text: "This is a test email from your server",
  })
  .then(() => console.log("✅ Email sent"))
  .catch((err) => console.error("❌ Email error", err));
