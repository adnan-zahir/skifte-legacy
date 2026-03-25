import express from "express";
import { prisma } from "../server";
import {
  authenticateToken,
  requireAdmin,
  optionalAuth,
} from "../middleware/auth";

const router = express.Router();

// Get all products (public, but with optional auth for admin features)
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { search, category, enabled, page = "1", limit = "20" } = req.query;

    const where: any = {};

    // If not admin, only show enabled products
    if (!req.user || req.user.role !== "ADMIN") {
      where.isEnabled = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { description: { contains: search as string } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (enabled !== undefined && req.user?.role === "ADMIN") {
      where.isEnabled = enabled === "true";
    }

    const pageNum = Number.parseInt(page as string);
    const limitNum = Number.parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limitNum,
      }),
      prisma.product.count({ where }),
    ]);

    // Always return consistent structure
    res.json({
      success: true,
      products: products || [],
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch products",
      products: [],
    });
  }
});

// Get single product
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    // If product is disabled and user is not admin, return 404
    if (!product.isEnabled && (!req.user || req.user.role !== "ADMIN")) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch product",
    });
  }
});

// Create product (admin only)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      category,
      stock,
      isEnabled,
      size,
      color,
    } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({
        success: false,
        error: "Name and price are required",
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || "",
        price: Number(price),
        image: image || "",
        category: category || "",
        stock: Number(stock) || 0,
        isEnabled: isEnabled !== undefined ? isEnabled : true,
        size: size || "",
        color: color || "",
      },
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create product error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create product",
    });
  }
});


// Update product (admin only)
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      category,
      stock,
      isEnabled,
      size,
      color,
    } = req.body;

    const existingProduct = await prisma.product.findUnique({
      where: { id: req.params.id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = Number(price);
    if (image !== undefined) updateData.image = image;
    if (category !== undefined) updateData.category = category;
    if (stock !== undefined) updateData.stock = Number(stock);
    if (isEnabled !== undefined) updateData.isEnabled = isEnabled;
    if (size !== undefined) updateData.size = size;
    if (color !== undefined) updateData.color = color;

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update product",
    });
  }
});


// Delete product (admin only)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const existingProduct = await prisma.product.findUnique({
      where: { id: req.params.id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    await prisma.product.delete({
      where: { id: req.params.id },
    });

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete product",
    });
  }
});

// Get product categories (public)
router.get("/meta/categories", async (req, res) => {
  try {
    const categories = await prisma.product.findMany({
      where: {
        isEnabled: true,
        category: { not: "" },
      },
      select: { category: true },
      distinct: ["category"],
    });

    const categoryList = categories
      .map((p) => p.category)
      .filter(Boolean)
      .sort();

    res.json({
      success: true,
      categories: categoryList,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch categories",
      categories: [],
    });
  }
});

export default router;
