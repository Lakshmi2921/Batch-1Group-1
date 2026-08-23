const nodemailer = require('nodemailer');

/**
 * Create Nodemailer transporter with graceful fallback for missing SMTP config.
 */
const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.SMTP_PORT || '2525'),
    auth: {
      user: process.env.SMTP_USER || 'dummy_user',
      pass: process.env.SMTP_PASS || 'dummy_pass',
    },
  });

/**
 * Generic send helper — never throws; logs failures.
 */
const sendEmail = async (options) => {
  const transporter = createTransporter();
  const message = {
    from: `${process.env.FROM_NAME || 'ShopSense'} <${process.env.FROM_EMAIL || 'noreply@shopsense.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };
  try {
    const info = await transporter.sendMail(message);
    console.log(`✉️  Email sent: ${info.messageId}`);
    return info;
  } catch (err) {
    console.warn(`⚠️  Email send failed (non-blocking): ${err.message}`);
    return null;
  }
};

// ── Template helpers ──────────────────────────────────────────────────────────

const sendWelcomeEmail = async (user) => {
  await sendEmail({
    email: user.email,
    subject: '🎉 Welcome to ShopSense!',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0d1526;color:#e2e8f0;padding:32px;border-radius:16px;">
        <h1 style="color:#14b8a6;">Welcome to ShopSense, ${user.name}!</h1>
        <p>Your account has been created successfully. Start exploring the multi-vendor marketplace today.</p>
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login"
           style="display:inline-block;background:#14b8a6;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
          Get Started →
        </a>
      </div>`,
    message: `Welcome to ShopSense, ${user.name}! Your account has been created.`,
  });
};

const sendEmailVerification = async (user, verificationToken) => {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email/${verificationToken}`;
  await sendEmail({
    email: user.email,
    subject: '📧 Verify Your ShopSense Email',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0d1526;color:#e2e8f0;padding:32px;border-radius:16px;">
        <h2 style="color:#14b8a6;">Verify Your Email</h2>
        <p>Click the link below to verify your email address. The link expires in 24 hours.</p>
        <a href="${url}" style="display:inline-block;background:#6366f1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
          Verify Email
        </a>
        <p style="margin-top:16px;font-size:12px;color:#64748b;">Or paste this URL: ${url}</p>
      </div>`,
    message: `Verify your ShopSense email: ${url}`,
  });
};

const sendPasswordReset = async (user, resetToken) => {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
  await sendEmail({
    email: user.email,
    subject: '🔐 ShopSense Password Reset',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0d1526;color:#e2e8f0;padding:32px;border-radius:16px;">
        <h2 style="color:#f43f5e;">Password Reset Request</h2>
        <p>You requested a password reset. Click the link below (expires in 1 hour).</p>
        <a href="${url}" style="display:inline-block;background:#f43f5e;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
          Reset Password
        </a>
        <p style="margin-top:16px;font-size:12px;color:#64748b;">If you didn't request this, ignore this email.</p>
      </div>`,
    message: `Reset your password: ${url}`,
  });
};

const sendLowStockAlert = async (vendor, product, currentStock) => {
  await sendEmail({
    email: vendor.email,
    subject: `⚠️ Low Stock Alert: ${product.name}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0d1526;color:#e2e8f0;padding:32px;border-radius:16px;">
        <h2 style="color:#f59e0b;">⚠️ Low Stock Alert</h2>
        <p>Your product <strong>${product.name}</strong> (SKU: ${product.sku}) is running low.</p>
        <p>Current stock: <strong style="color:#f43f5e;">${currentStock} units</strong></p>
        <p>Please restock soon to avoid stockouts.</p>
      </div>`,
    message: `Low stock alert for ${product.name}: ${currentStock} units remaining.`,
  });
};

const sendOrderConfirmation = async (customer, order) => {
  await sendEmail({
    email: customer.email,
    subject: `✅ Order Confirmed – #${order._id.toString().slice(-8).toUpperCase()}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0d1526;color:#e2e8f0;padding:32px;border-radius:16px;">
        <h2 style="color:#10b981;">Order Confirmed!</h2>
        <p>Hi ${customer.name}, your order has been confirmed.</p>
        <p><strong>Order ID:</strong> #${order._id.toString().slice(-8).toUpperCase()}</p>
        <p><strong>Total:</strong> $${order.totalAmount?.toFixed(2) || '0.00'}</p>
        <p><strong>Status:</strong> ${order.status}</p>
      </div>`,
    message: `Your ShopSense order has been confirmed.`,
  });
};

const sendVendorApprovalEmail = async (vendor) => {
  await sendEmail({
    email: vendor.email,
    subject: '🎉 Your Vendor Account Has Been Approved!',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0d1526;color:#e2e8f0;padding:32px;border-radius:16px;">
        <h2 style="color:#14b8a6;">Account Approved!</h2>
        <p>Congratulations ${vendor.name}! Your vendor account for <strong>${vendor.businessName}</strong> has been approved.</p>
        <p>You can now start listing products and selling on ShopSense.</p>
        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login"
           style="display:inline-block;background:#14b8a6;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
          Start Selling →
        </a>
      </div>`,
    message: `Your ShopSense vendor account has been approved!`,
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendEmailVerification,
  sendPasswordReset,
  sendLowStockAlert,
  sendOrderConfirmation,
  sendVendorApprovalEmail,
};
