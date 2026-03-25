import express from "express";
import { prisma } from "../server";
import { authenticateToken } from "../middleware/auth";

const router = express.Router();

// Get user cart
router.get("/", authenticateToken, async (req, res) => {
  const cartItems = await prisma.cartItem.findMany({
    where: { userId: req.user.id },
    include: { product: true },
  });

  const cleaned = cleanDecimalFields(cartItems);

  res.json(cleaned);
});
  

// Add or update cart item
router.post("/add", authenticateToken, async (req, res) => {
  const { productId, quantity = 1, size, color } = req.body;
  if (quantity < 1) {
    return res.status(400).json({ error: "Quantity must be at least 1" });
  }

  try {
    const existing = await prisma.cartItem.findFirst({
      where: { userId: req.user.id, productId, size, color },
    });

    if (existing) {
      const updated = await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      });
      return res.json(updated);
    }

    const newItem = await prisma.cartItem.create({
      data: { userId: req.user.id, productId, quantity, size, color },
    });
    res.status(201).json(newItem);
  } catch (error) {
    console.error("Failed to add to cart:", error);
    res.status(500).json({ error: "Failed to add to cart" });
  }
});

// Update quantity
router.put("/update/:id", authenticateToken, async (req, res) => {
  const { quantity } = req.body;
  if (quantity < 1) {
    return res.status(400).json({ error: "Quantity must be at least 1" });
  }

  try {
    const updated = await prisma.cartItem.update({
      where: { id: req.params.id },
      data: { quantity },
    });
    res.json(updated);
  } catch (error) {
    console.error("Failed to update cart item:", error);
    res.status(500).json({ error: "Failed to update item" });
  }
});

// Remove item
router.delete("/remove/:id", authenticateToken, async (req, res) => {
  try {
    await prisma.cartItem.delete({ where: { id: req.params.id } });
    res.json({ message: "Item removed" });
  } catch (error) {
    console.error("Failed to remove item:", error);
    res.status(500).json({ error: "Failed to remove item" });
  }
});

// Clear cart
router.delete("/clear", authenticateToken, async (req, res) => {
  try {
    await prisma.cartItem.deleteMany({ where: { userId: req.user.id } });
    res.json({ message: "Cart cleared" });
  } catch (error) {
    console.error("Failed to clear cart:", error);
    res.status(500).json({ error: "Failed to clear cart" });
  }
});

function cleanDecimalFields(data) {
  if (Array.isArray(data)) {
    return data.map(cleanDecimalFields);
  }
  if (data && typeof data === "object") {
    const result = {};
    for (const key in data) {
      if (
        data[key] &&
        typeof data[key] === "object" &&
        typeof data[key].toNumber === "function"
      ) {
        result[key] = data[key].toNumber();
      } else {
        result[key] = cleanDecimalFields(data[key]);
      }
    }
    return result;
  }
  return data;
}
  

export default router;
