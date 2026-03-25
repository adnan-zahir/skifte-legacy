import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../server";
import { authenticateToken } from "../middleware/auth";
import { sendEmail } from "../utils/email";

const router = express.Router();

// User Registration (for testing purposes)
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validate input
    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ error: "Email, password, and name are required" });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ error: "User with this email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: "USER",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    // Generate token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "24h" },
    );

    res.status(201).json({
      message: "User created successfully",
      token,
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

// Unified Login for both users and admins
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "24h" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// Verify Token
router.get("/verify", authenticateToken, (req: any, res) => {
  res.json({
    message: "Token is valid",
    user: req.user,
  });
});

// Logout (client-side token removal, but we can log it)
router.post("/logout", authenticateToken, (req: any, res) => {
  // In a real app, you might want to blacklist the token
  console.log(`User ${req.user.email} logged out`);
  res.json({ message: "Logout successful" });
});

// Generate account for customer
router.post("/generate-account", authenticateToken, async (req, res) => {
  try {
    const { customerId } = req.body;

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    if (customer.hasAccount) {
      return res.status(400).json({ error: "Customer already has an account" });
    }

    // Generate random password
    const password = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user account
    const user = await prisma.user.create({
      data: {
        email: customer.email,
        password: hashedPassword,
        name: customer.name,
        role: "USER",
      },
    });

    // Update customer
    await prisma.customer.update({
      where: { id: customerId },
      data: { hasAccount: true },
    });

    // Send email with credentials
    await sendEmail({
      to: customer.email,
      subject: "Your Skifte Studio Account",
      html: `
        <h1>Welcome to Skifte Studio!</h1>
        <p>Your account has been created. Here are your login credentials:</p>
        <p><strong>Email:</strong> ${customer.email}</p>
        <p><strong>Password:</strong> ${password}</p>
        <p>Please login and change your password as soon as possible.</p>
        <p>Thank you for joining our community!</p>
      `,
    });

    res.json({
      message: "Account generated successfully",
      email: customer.email,
      password,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error("Failed to generate account:", error);
    res.status(500).json({ error: "Failed to generate account" });
  }
});

// Reset password
router.post("/reset-password", authenticateToken, async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Generate new password
    const newPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Send email with new credentials
    await sendEmail({
      to: user.email,
      subject: "Your Skifte Studio Password Reset",
      html: `
        <h1>Password Reset</h1>
        <p>Your password has been reset. Here are your new login credentials:</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Password:</strong> ${newPassword}</p>
        <p>Please login and change your password as soon as possible.</p>
      `,
    });

    res.json({
      message: "Password reset successfully",
      email: user.email,
      password: newPassword,
    });
  } catch (error) {
    console.error("Failed to reset password:", error);
    res.status(500).json({ error: "Failed to reset password" });
  }
});

export default router;
