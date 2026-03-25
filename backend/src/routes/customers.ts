import express from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../server";
import { authenticateToken, requireAdmin } from "../middleware/auth";
import { sendAccountCredentials, sendPasswordReset } from "../utils/email";

const router = express.Router();

// Create customer (from Join Us form)
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const existingCustomer = await prisma.customer.findUnique({
      where: { email },
    });

    if (existingCustomer) {
      return res
        .status(400)
        .json({ error: "You have already registered your interest." });
    }

    const customer = await prisma.customer.create({
      data: { name, email, phone, address, hasAccount: false },
    });

    res.status(201).json({ message: "Thank you for joining!", customer });
  } catch (error) {
    console.error("❌ Error creating customer:", error);
    res.status(500).json({ error: "Failed to create customer" });
  }
});

// Get all customers (admin only)
router.get("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { search, hasAccount } = req.query;
    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }

    if (hasAccount !== undefined) {
      where.hasAccount = hasAccount === "true";
    }

    const customers = await prisma.customer.findMany({
      where,
      include: {
        user: {
          select: { lastPasswordResetAt: true, isPasswordGenerated: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(customers);
  } catch (error) {
    console.error("❌ Error fetching customers:", error);
    res.status(500).json({ error: "Failed to fetch customers" });
  }
});

// Generate account for customer
router.post(
  "/:id/generate-account",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id: req.params.id },
      });
      if (!customer)
        return res.status(404).json({ error: "Customer not found" });

      const existingUser = await prisma.user.findUnique({
        where: { email: customer.email },
      });
      if (existingUser)
        return res
          .status(400)
          .json({ error: "User already exists with this email" });

      const password = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(password, 10);

      const createdUser = await prisma.user.create({
        data: {
          email: customer.email,
          password: hashedPassword,
          name: customer.name,
          role: "USER",
          eventBatch: customer.eventBatch || null,
          lastPasswordResetAt: new Date(),
          isPasswordGenerated: false,
        },
      });

      await prisma.customer.update({
        where: { id: req.params.id },
        data: { hasAccount: true, userId: createdUser.id },
      });

      await sendAccountCredentials(customer.email, customer.name, password);

      console.log(`✅ Account created & email sent to ${customer.email}`);
      res.json({ message: "Account generated and credentials sent via email" });
    } catch (error) {
      console.error("❌ Error generating account:", error);
      res.status(500).json({ error: "Failed to generate account" });
    }
  }
);

// Reset password
router.post(
  "/:id/reset-password",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id: req.params.id },
      });
      if (!customer || !customer.hasAccount)
        return res
          .status(400)
          .json({ error: "Customer doesn't have an account" });

      const user = await prisma.user.findUnique({
        where: { email: customer.email },
      });
      if (!user)
        return res.status(404).json({ error: "User account not found" });

      const newPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      await prisma.user.update({
        where: { email: customer.email },
        data: {
          password: hashedPassword,
          lastPasswordResetAt: new Date(),
          isPasswordGenerated: true,
        },
      });

      console.log(`✅ Password reset for ${customer.email}`);
      res.json({
        message: "Password reset successfully. Password not sent to customer.",
      });
    } catch (error) {
      console.error("❌ Error resetting password:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  }
);

// Generate new password (toggle back to non-reset state)
router.post(
  "/:id/generate-new-password",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const customer = await prisma.customer.findUnique({
        where: { id: req.params.id },
      });
      if (!customer || !customer.hasAccount)
        return res
          .status(400)
          .json({ error: "Customer doesn't have an account" });

      const user = await prisma.user.findUnique({
        where: { email: customer.email },
      });
      if (!user)
        return res.status(404).json({ error: "User account not found" });

      const newPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      await prisma.user.update({
        where: { email: customer.email },
        data: {
          password: hashedPassword,
          lastPasswordResetAt: new Date(),
          isPasswordGenerated: false,
        },
      });

      await sendPasswordReset(customer.email, customer.name, newPassword);

      console.log(
        `✅ New password generated and email sent to ${customer.email}`
      );
      res.json({
        message: "New password generated and sent to customer email.",
      });
    } catch (error) {
      console.error("❌ Error generating new password:", error);
      res.status(500).json({ error: "Failed to generate new password" });
    }

    console.time("generateNewPassword");
    // kode proses...
    console.timeEnd("generateNewPassword");
  }
);

export default router;
