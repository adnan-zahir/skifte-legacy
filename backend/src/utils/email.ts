import nodemailer from "nodemailer";

// Create transporter (correct function name!)
const transporter = nodemailer.createTransport({
  service: "gmail", // pakai service, biar otomatis set host & port Gmail
  auth: {
    user: process.env.SMTP_USER, // alamat Gmail kamu
    pass: process.env.SMTP_PASS, // app password (bukan password biasa!)
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn("⚠️ SMTP credentials not set. Skipping real email send.");
      console.log("📧 Simulated email send:", { to, subject });
      return {
        success: true,
        message: "Email not configured (development mode)",
      };
    }

    const info = await transporter.sendMail({
      from: `"Skifte Studio" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });

    console.log("✅ Email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Email send error:", error);
    throw new Error("Failed to send email");
  }
};

export const sendAccountCredentials = async (
  email: string,
  name: string,
  password: string
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #000;">Welcome to Skifte Studio!</h2>
      <p>Hello ${name},</p>
      <p>Your account has been created successfully. Here are your login credentials:</p>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Password:</strong> ${password}</p>
      </div>
      
      <p>You can now log in to your account at: <a href="${process.env.FRONTEND_URL}/login">Login Here</a></p>
      
      <p><strong>Important:</strong> Please change your password after your first login for security.</p>
      
      <p>If you have any questions, feel free to contact our support team.</p>
      
      <p>Best regards,<br>Skifte Studio Team</p>
    </div>
  `;

  return sendEmail(email, "Your Skifte Studio Account Credentials", html);
};

export const sendPasswordReset = async (
  email: string,
  name: string,
  newPassword: string
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #000;">Password Reset - Skifte Studio</h2>
      <p>Hello ${name},</p>
      <p>Your password has been reset successfully. Here are your new login credentials:</p>
      
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>New Password:</strong> ${newPassword}</p>
      </div>
      
      <p>You can log in with these credentials at: <a href="${process.env.FRONTEND_URL}/login">Login Here</a></p>
      
      <p><strong>Important:</strong> Please change your password after logging in for security.</p>
      
      <p>If you didn't request this password reset, please contact our support team immediately.</p>
      
      <p>Best regards,<br>Skifte Studio Team</p>
    </div>
  `;

  return sendEmail(email, "Your Password Has Been Reset - Skifte Studio", html);
};
