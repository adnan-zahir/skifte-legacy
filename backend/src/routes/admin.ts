import express from "express";
import { prisma } from "../server";
import { authenticateToken, requireAdmin } from "../middleware/auth";

const router = express.Router();

// Get dashboard stats
router.get(
  "/dashboard-stats",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const [totalOrders, totalProducts, totalCustomers, orders] =
        await Promise.all([
          prisma.order.count(),
          prisma.product.count(),
          prisma.customer.count(),
          prisma.order.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              orderNumber: true,
              customerName: true,
              totalAmount: true,
              status: true,
              createdAt: true,
            },
          }),
        ]);

      const totalRevenue = await prisma.order.aggregate({
        _sum: {
          totalAmount: true,
        },
        where: {
          status: {
            in: ["PAID", "PACKED", "SHIPPED", "DELIVERED"],
          },
        },
      });

      res.json({
        success: true,
        totalOrders: totalOrders || 0,
        totalProducts: totalProducts || 0,
        totalCustomers: totalCustomers || 0,
        totalRevenue: Number.parseFloat(
          totalRevenue._sum.totalAmount?.toString() || "0"
        ),
        recentOrders: orders || [],
      });
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch dashboard stats",
        totalOrders: 0,
        totalProducts: 0,
        totalCustomers: 0,
        totalRevenue: 0,
        recentOrders: [],
      });
    }
  }
);

export default router;
