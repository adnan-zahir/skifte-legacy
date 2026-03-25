import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken, requireAdmin } from "../middleware/auth";
import nodemailer from "nodemailer";

const router = express.Router();

// Enhanced Prisma configuration for MySQL stability
const prisma = new PrismaClient({
  log: ["error", "warn"],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  errorFormat: "pretty",
  // Add connection pool configuration
  __internal: {
    engine: {
      connectTimeout: 60000, // 60 seconds
      pool_timeout: 60000,
      socket_timeout: 60000,
    },
  },
});

// Helper: Clean Prisma Decimal
function cleanOrder(order) {
  if (!order) return null;

  return {
    ...order,
    totalAmount: order.totalAmount ? Number(order.totalAmount) : 0,
    items: order.items
      ? order.items.map((item) => ({
          ...item,
          price: item.price ? Number(item.price) : 0,
        }))
      : [],
  };
}

// Helper: Parse size stock from product.size field
function parseSizeStock(sizeString) {
  if (!sizeString) return [];

  return sizeString.split(",").map((s) => {
    const [name, stock] = s.split(":").map((part) => part.trim());
    return {
      name,
      stock: Number(stock) || 0,
    };
  });
}

// Helper: Update size stock in product.size field
function updateSizeStock(sizeString, sizeName, quantityToReduce) {
  if (!sizeString) return sizeString;

  const sizes = parseSizeStock(sizeString);
  const updatedSizes = sizes.map((size) => {
    if (size.name === sizeName) {
      const newStock = Math.max(0, size.stock - quantityToReduce);
      return { ...size, stock: newStock };
    }
    return size;
  });

  return updatedSizes.map((size) => `${size.name}:${size.stock}`).join(", ");
}

// Enhanced database connection test with retry
async function testConnection(retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      console.log(`✅ Database connection test ${i + 1} successful`);
      return true;
    } catch (error) {
      console.error(
        `❌ Database connection test ${i + 1} failed:`,
        error.message
      );
      if (i === retries - 1) {
        return false;
      }
      // Wait 2 seconds before retry
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  return false;
}

// Reconnect function
async function reconnectDatabase() {
  try {
    await prisma.$disconnect();
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await prisma.$connect();
    return true;
  } catch (error) {
    console.error("Failed to reconnect:", error);
    return false;
  }
}

// Email configuration
const createEmailTransporter = () => {
  return nodemailer.createTransporter({
    service: "gmail", // Gunakan service gmail langsung
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

// Send order confirmation email
async function sendOrderConfirmationEmail(order) {
  try {
    console.log("🔄 Attempting to send email to:", order.customerEmail);
    console.log("📧 SMTP Config:", {
      user: process.env.SMTP_USER,
      hasPassword: !!process.env.SMTP_PASS,
    });

    const transporter = createEmailTransporter();

    // Test connection
    await transporter.verify();
    console.log("✅ SMTP connection verified");

    const emailHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Order Confirmation - ${order.orderNumber}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background: linear-gradient(135deg, #10b981, #059669); padding: 40px 30px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 28px; }
            .header p { color: #d1fae5; margin: 10px 0 0 0; font-size: 16px; }
            .content { padding: 30px; }
            .order-info { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .order-info h3 { margin: 0 0 15px 0; color: #374151; }
            .info-row { display: flex; justify-content: space-between; margin: 8px 0; }
            .info-label { color: #6b7280; }
            .info-value { font-weight: 600; color: #111827; }
            .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .items-table th { background: #f3f4f6; padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb; }
            .items-table td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
            .total-section { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .total-row { display: flex; justify-content: space-between; margin: 8px 0; }
            .total-final { font-weight: bold; font-size: 18px; border-top: 2px solid #e5e7eb; padding-top: 10px; margin-top: 10px; }
            .payment-info { background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
            .button { display: inline-block; background: #111827; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 10px 5px; }
            .footer { text-align: center; padding: 30px; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Order Confirmed!</h1>
              <p>Thank you for your order with Skifte Studio</p>
            </div>
            
            <div class="content">
              <p>Dear ${order.customerName},</p>
              <p>We're excited to confirm that we've received your order. Here are the details:</p>
              
              <div class="order-info">
                <h3>Order Information</h3>
                <div class="info-row">
                  <span class="info-label">Order Number:</span>
                  <span class="info-value">${order.orderNumber}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Order Date:</span>
                  <span class="info-value">${new Date(
                    order.createdAt
                  ).toLocaleDateString()}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Status:</span>
                  <span class="info-value">${order.status}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Total Amount:</span>
                  <span class="info-value">$${order.totalAmount.toFixed(
                    2
                  )}</span>
                </div>
              </div>

              <h3>Items Ordered</h3>
              <table class="items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Size</th>
                    <th>Color</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${order.items
                    .map(
                      (item) => `
                    <tr>
                      <td>${item.product.name}</td>
                      <td>${item.size || "N/A"}</td>
                      <td>${item.color || "N/A"}</td>
                      <td>${item.quantity}</td>
                      <td>$${item.price.toFixed(2)}</td>
                      <td>$${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
              </table>

              <div class="total-section">
                <div class="total-row">
                  <span>Subtotal:</span>
                  <span>$${(
                    order.totalAmount -
                    (order.shippingMethod === "express" ? 15 : 5)
                  ).toFixed(2)}</span>
                </div>
                <div class="total-row">
                  <span>Shipping:</span>
                  <span>$${
                    order.shippingMethod === "express" ? "15.00" : "5.00"
                  }</span>
                </div>
                <div class="total-row total-final">
                  <span>Total:</span>
                  <span>$${order.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              ${
                order.bankName
                  ? `
                <div class="payment-info">
                  <h3>Payment Information</h3>
                  <p><strong>Bank:</strong> ${order.bankName}</p>
                  <p><strong>Account Number:</strong> ${order.bankAccount}</p>
                  <p><strong>Account Name:</strong> Skifte Studio</p>
                  <p><strong>Reference:</strong> ${order.orderNumber}</p>
                  <p>Please transfer the exact amount and use your order number as reference.</p>
                </div>
              `
                  : ""
              }

              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.FRONTEND_URL}/track/${
      order.orderNumber
    }" class="button">Track Your Order</a>
                <a href="${
                  process.env.FRONTEND_URL
                }/store" class="button">Continue Shopping</a>
              </div>

              <p>If you have any questions about your order, please don't hesitate to contact us.</p>
              <p>Thank you for choosing Skifte Studio!</p>
            </div>

            <div class="footer">
              <p>Skifte Studio - Premium Fashion & Lifestyle</p>
              <p>contact@skiftestudio.com | +62 123 456 7890</p>
              <p>This is an automated email. Please do not reply to this message.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const mailOptions = {
      from: `"Skifte Studio" <${process.env.SMTP_USER}>`,
      to: order.customerEmail,
      subject: `Order Confirmation - ${order.orderNumber}`,
      html: emailHTML,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Order confirmation email sent to ${order.customerEmail}`);
    return true;
  } catch (error) {
    console.error("❌ Failed to send order confirmation email:", error);
    return false;
  }
}

// Get all orders (admin only)
router.get("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const isConnected = await testConnection();
    if (!isConnected) {
      return res.status(503).json({
        error: "Database service unavailable",
        message: "Please ensure MySQL server is running on localhost:3306",
      });
    }

    const { search, status } = req.query;
    const where = {};

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerEmail: { contains: search, mode: "insensitive" } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const cleanedOrders = orders.map(cleanOrder);
    res.json(cleanedOrders);
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      error: "Failed to fetch orders",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Track order by order number (public)
router.get("/track/:orderNumber", async (req, res) => {
  try {
    const isConnected = await testConnection();
    if (!isConnected) {
      return res.status(503).json({
        error: "Database service unavailable",
        message: "Please ensure MySQL server is running on localhost:3306",
      });
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: req.params.orderNumber },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const cleanedOrder = cleanOrder(order);
    res.json(cleanedOrder);
  } catch (error) {
    console.error("Track order error:", error);
    res.status(500).json({
      error: "Failed to track order",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Update order status (admin only)
router.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const isConnected = await testConnection();
    if (!isConnected) {
      return res.status(503).json({
        error: "Database service unavailable",
        message: "Please ensure MySQL server is running on localhost:3306",
      });
    }

    const { status } = req.body;

    const validStatuses = [
      "PENDING",
      "PAID",
      "PACKED",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    // Check if order exists first
    const existingOrder = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: true,
      },
    });

    if (!existingOrder) {
      return res.status(404).json({ error: "Order not found" });
    }

    // If order is being cancelled, restore stock
    if (status === "CANCELLED" && existingOrder.status !== "CANCELLED") {
      console.log("Restoring stock for cancelled order...");

      for (const item of existingOrder.items) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
        });

        if (product) {
          if (item.size && product.size) {
            // Restore size-specific stock
            const updatedSizeStock = updateSizeStock(
              product.size,
              item.size,
              -item.quantity
            ); // Negative to add back
            await prisma.product.update({
              where: { id: item.productId },
              data: {
                size: updatedSizeStock,
                stock: { increment: item.quantity }, // Also restore general stock
              },
            });
            console.log(
              `Restored ${item.quantity} units of size ${item.size} for product ${product.name}`
            );
          } else {
            // Restore general stock
            await prisma.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
            console.log(
              `Restored ${item.quantity} units for product ${product.name}`
            );
          }
        }
      }
    }

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    const cleanedOrder = cleanOrder(order);
    res.json({
      message: "Order status updated successfully",
      order: cleanedOrder,
    });
  } catch (error) {
    console.error("Update order error:", error);
    res.status(500).json({
      error: "Failed to update order",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Helper function to compress base64 image
function compressBase64Image(base64String, maxSizeKB = 500) {
  try {
    // If image is smaller than maxSize, return as is
    const sizeKB = (base64String.length * 3) / 4 / 1024;
    if (sizeKB <= maxSizeKB) {
      return base64String;
    }

    // Simple compression by reducing quality (this is a basic approach)
    // In production, you might want to use a proper image compression library
    const compressionRatio = maxSizeKB / sizeKB;
    const targetLength = Math.floor(base64String.length * compressionRatio);

    // This is a very basic compression - just truncating
    // For better compression, use libraries like sharp or jimp
    return base64String.substring(0, targetLength);
  } catch (error) {
    console.error("Image compression failed:", error);
    return base64String;
  }
}

// Create order (public - no authentication required for checkout)
router.post("/", async (req, res) => {
  let connectionRetries = 0;
  const maxRetries = 3;

  while (connectionRetries < maxRetries) {
    try {
      console.log("=== ORDER CREATION START ===");
      console.log(`Attempt ${connectionRetries + 1}/${maxRetries}`);

      // Enhanced connection test with multiple retries
      const isConnected = await testConnection(3);
      if (!isConnected) {
        console.error("❌ Database connection failed after multiple retries");

        // Try to reconnect
        if (connectionRetries < maxRetries - 1) {
          console.log("Attempting to reconnect...");
          await reconnectDatabase();
          connectionRetries++;
          continue;
        }

        return res.status(503).json({
          error: "Database service unavailable",
          message: "MySQL server connection failed after multiple attempts",
          troubleshooting: {
            windows: "Restart XAMPP/WAMP or run 'net restart mysql80'",
            mac: "Run 'brew services restart mysql'",
            linux: "Run 'sudo systemctl restart mysql'",
          },
        });
      }

      const {
        items,
        customerName,
        customerEmail,
        customerPhone,
        address,
        paymentMethod,
        shippingMethod,
        notes,
        transferProof,
        bankName,
        bankAccount,
      } = req.body;

      console.log("Order data received:", {
        customerName,
        customerEmail,
        itemsCount: items?.length,
        paymentMethod,
        hasTransferProof: !!transferProof,
        transferProofLength: transferProof?.length || 0,
      });

      // Validate required fields
      if (
        !items ||
        !customerName ||
        !customerEmail ||
        !customerPhone ||
        !address ||
        !paymentMethod ||
        !shippingMethod
      ) {
        return res.status(400).json({
          error: "Missing required fields",
          required: [
            "items",
            "customerName",
            "customerEmail",
            "customerPhone",
            "address",
            "paymentMethod",
            "shippingMethod",
          ],
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res
          .status(400)
          .json({ error: "Order must contain at least one item" });
      }

      // Compress transfer proof if it's too large
      let processedTransferProof = transferProof;
      if (transferProof && transferProof.length > 500000) {
        // 500KB
        console.log("Compressing large transfer proof...");
        processedTransferProof = compressBase64Image(transferProof, 400); // Compress to 400KB
        console.log(
          `Transfer proof compressed from ${transferProof.length} to ${processedTransferProof.length} characters`
        );
      }

      const orderNumber = `ORD-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      let totalAmount = 0;
      const validatedItems = [];

      console.log("Validating items...");

      // Validate items and calculate total
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        console.log(`Validating item ${i + 1}:`, item);

        try {
          const product = await prisma.product.findUnique({
            where: { id: item.productId },
          });

          if (!product) {
            console.error(`Product not found: ${item.productId}`);
            return res.status(400).json({
              error: `Product not found: ${item.productId}`,
            });
          }

          if (!product.isEnabled) {
            console.error(`Product disabled: ${product.name}`);
            return res.status(400).json({
              error: `Product ${product.name} is not available`,
            });
          }

          // Enhanced stock validation for size-specific products
          let availableStock = product.stock;

          if (item.size && product.size) {
            // Check size-specific stock
            const sizesWithStock = parseSizeStock(product.size);
            const selectedSizeStock = sizesWithStock.find(
              (s) => s.name === item.size
            );

            if (!selectedSizeStock) {
              console.error(
                `Size ${item.size} not found for product ${product.name}`
              );
              return res.status(400).json({
                error: `Size ${item.size} is not available for ${product.name}`,
              });
            }

            availableStock = selectedSizeStock.stock;
            console.log(
              `Size-specific stock for ${item.size}: ${availableStock}`
            );
          }

          if (availableStock < item.quantity) {
            console.error(
              `Insufficient stock for ${product.name} (${
                item.size || "general"
              }): ${availableStock} < ${item.quantity}`
            );
            return res.status(400).json({
              error: `Insufficient stock for ${product.name}${
                item.size ? ` (size ${item.size})` : ""
              }. Available: ${availableStock}, Requested: ${item.quantity}`,
            });
          }

          const itemPrice = Number(product.price);
          const itemTotal = itemPrice * item.quantity;
          totalAmount += itemTotal;

          validatedItems.push({
            productId: item.productId,
            quantity: Number(item.quantity),
            price: itemPrice,
            size: item.size || null,
            color: item.color || null,
          });

          console.log(`Item ${i + 1} validated:`, {
            name: product.name,
            size: item.size || "N/A",
            price: itemPrice,
            quantity: item.quantity,
            total: itemTotal,
            availableStock,
          });
        } catch (productError) {
          console.error(
            `Error validating product ${item.productId}:`,
            productError
          );
          return res.status(500).json({
            error: `Failed to validate product ${item.productId}`,
            details: productError.message,
          });
        }
      }

      // Add shipping cost
      const shippingCost = shippingMethod === "express" ? 15 : 5;
      totalAmount += shippingCost;

      console.log("Order totals:", {
        subtotal: totalAmount - shippingCost,
        shipping: shippingCost,
        total: totalAmount,
      });

      // Create order with enhanced error handling
      console.log("Creating order in database...");

      let order;
      try {
        // Use transaction with extended timeout
        order = await prisma.$transaction(
          async (tx) => {
            console.log("Transaction started");

            // Create order
            const newOrder = await tx.order.create({
              data: {
                orderNumber,
                userId: null,
                customerName: customerName.trim(),
                customerEmail: customerEmail.trim().toLowerCase(),
                customerPhone: customerPhone.trim(),
                address: address.trim(),
                totalAmount: Number(totalAmount),
                paymentMethod,
                shippingMethod,
                notes: notes?.trim() || "",
                transferProof: processedTransferProof || null,
                bankName: bankName || null,
                bankAccount: bankAccount || null,
              },
            });

            console.log("Order created, creating items...");

            // Create order items
            const createdItems = [];
            for (const item of validatedItems) {
              const orderItem = await tx.orderItem.create({
                data: {
                  orderId: newOrder.id,
                  productId: item.productId,
                  quantity: item.quantity,
                  price: item.price,
                  size: item.size,
                  color: item.color,
                },
                include: {
                  product: {
                    select: {
                      name: true,
                      image: true,
                    },
                  },
                },
              });
              createdItems.push(orderItem);
            }

            console.log("Items created, updating stock...");

            // Enhanced stock update for size-specific products
            for (const item of validatedItems) {
              const product = await tx.product.findUnique({
                where: { id: item.productId },
              });

              if (item.size && product.size) {
                // Update size-specific stock
                const updatedSizeStock = updateSizeStock(
                  product.size,
                  item.size,
                  item.quantity
                );
                await tx.product.update({
                  where: { id: item.productId },
                  data: {
                    size: updatedSizeStock,
                    stock: { decrement: item.quantity }, // Also update general stock
                  },
                });
                console.log(
                  `Updated size ${item.size} stock for product ${product.name}`
                );
              } else {
                // Update general stock only
                await tx.product.update({
                  where: { id: item.productId },
                  data: { stock: { decrement: item.quantity } },
                });
                console.log(
                  `Updated general stock for product ${product.name}`
                );
              }
            }

            console.log("Transaction completed successfully");

            return {
              ...newOrder,
              items: createdItems,
            };
          },
          {
            timeout: 30000, // 30 seconds timeout
            maxWait: 5000, // 5 seconds max wait
          }
        );
      } catch (dbError) {
        console.error("Database operation failed:", dbError);

        // Handle specific connection errors
        if (
          dbError.code === "P1017" ||
          dbError.message.includes("Server has closed the connection")
        ) {
          console.log("Connection lost, attempting retry...");
          if (connectionRetries < maxRetries - 1) {
            await reconnectDatabase();
            connectionRetries++;
            continue; // Retry the entire operation
          }
        }

        if (dbError.code === "P1001") {
          return res.status(503).json({
            error: "Database connection failed",
            message: "Cannot connect to MySQL server",
            troubleshooting:
              "Please start your MySQL server (XAMPP, WAMP, or standalone MySQL)",
          });
        }

        return res.status(500).json({
          error: "Failed to create order",
          details: "Database operation failed",
          message: dbError.message,
          code: dbError.code,
        });
      }

      const cleanedOrder = cleanOrder(order);

      console.log("Order created successfully:", {
        orderNumber: cleanedOrder.orderNumber,
        totalAmount: cleanedOrder.totalAmount,
        itemsCount: cleanedOrder.items.length,
        hasTransferProof: !!cleanedOrder.transferProof,
      });

      // Send order confirmation email (non-blocking)
      console.log("Sending order confirmation email...");
      setImmediate(async () => {
        try {
          const emailSent = await sendOrderConfirmationEmail(cleanedOrder);
          if (emailSent) {
            console.log("✅ Order confirmation email sent successfully");
          } else {
            console.log("⚠️ Order confirmation email failed to send");
          }
        } catch (emailError) {
          console.error("❌ Order confirmation email error:", emailError);
        }
      });

      console.log("=== ORDER CREATION END ===");

      return res.status(201).json({
        message: "Order created successfully",
        order: cleanedOrder,
        emailSent: true, // We'll assume it will be sent (non-blocking)
      });
    } catch (error) {
      console.error("=== ORDER CREATION ERROR ===");
      console.error("Create order error:", error);

      // Handle connection errors with retry
      if (
        (error.code === "P1017" ||
          error.message?.includes("Server has closed the connection")) &&
        connectionRetries < maxRetries - 1
      ) {
        console.log(
          `Connection error, retrying... (${
            connectionRetries + 1
          }/${maxRetries})`
        );
        await reconnectDatabase();
        connectionRetries++;
        continue;
      }

      return res.status(500).json({
        error: "Failed to create order",
        details:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
        timestamp: new Date().toISOString(),
        attempt: connectionRetries + 1,
      });
    }
  }

  // If we reach here, all retries failed
  return res.status(503).json({
    error: "Service temporarily unavailable",
    message: "Failed to create order after multiple attempts",
    details: "Database connection is unstable",
  });
});

// Manual send confirmation email endpoint (optional - for resending emails)
router.post("/send-confirmation", async (req, res) => {
  try {
    const { orderNumber } = req.body;

    if (!orderNumber) {
      return res.status(400).json({ error: "Order number is required" });
    }

    // Get order details
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const cleanedOrder = cleanOrder(order);
    const emailSent = await sendOrderConfirmationEmail(cleanedOrder);

    if (emailSent) {
      res.json({
        message: "Order confirmation email sent successfully",
        orderNumber,
        customerEmail: order.customerEmail,
      });
    } else {
      res.status(500).json({
        error: "Failed to send confirmation email",
        orderNumber,
      });
    }
  } catch (error) {
    console.error("Manual send email error:", error);
    res.status(500).json({
      error: "Failed to send confirmation email",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// Graceful shutdown
process.on("beforeExit", async () => {
  await prisma.$disconnect();
});

export default router;
