import express from "express";
import { prisma } from "../server";

const router = express.Router();

// Submit contact form
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const contact = await prisma.contact.create({
      data: {
        name,
        email,
        message,
      },
    });

    // TODO: Send email notification to admin
    console.log(`New contact message from ${name} (${email}): ${message}`);

    res.status(201).json({ message: "Contact message sent successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to send contact message" });
  }
});

export default router;
