import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  const eventBatch = "summer-2025";

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@skiftestudio.com" },
    update: {},
    create: {
      email: "admin@skiftestudio.com",
      password: adminPassword,
      name: "Admin User",
      role: "ADMIN",
      eventBatch,
      lastPasswordResetAt: new Date(),
    },
  });

  console.log("✅ Admin user created:", admin.email);

  // Create test user
  const userPassword = await bcrypt.hash("user123", 12);
  const user = await prisma.user.upsert({
    where: { email: "user@skiftestudio.com" },
    update: {},
    create: {
      email: "user@skiftestudio.com",
      password: userPassword,
      name: "Test User",
      role: "USER",
      eventBatch,
      lastPasswordResetAt: new Date(),
    },
  });

  console.log("✅ Test user created:", user.email);

  // Create sample products
  const products = [
    {
      name: "BOXY TEE",
      description:
        "A sleek, modern desk lamp with adjustable brightness and clean lines.",
      price: 89.99,
      category: "tshirt",
      stock: 25,
      image:
        "https://pegador.ch/cdn/shop/files/PGDR_NEVER-TOO-LATE-ECOMMERCE-MALE-DAY-1281.jpg?v=1707393812",
    },
    {
      name: "BOXY TEE grey",
      description: "Abstract geometric wall art perfect for modern interiors.",
      price: 149.99,
      category: "tshirt",
      stock: 15,
      image:
        "https://def-live.cdn.aboutyou.cloud/images/1986fb9ef89a9b82045d9ebc4a48c419.jpg?quality=75&height=832&width=596",
    },
  ];

  const createdProducts = [];
  for (const productData of products) {
    const existingProduct = await prisma.product.findFirst({
      where: { name: productData.name },
    });

    if (!existingProduct) {
      const product = await prisma.product.create({
        data: productData,
      });
      createdProducts.push(product);
      console.log(`✅ Product created: ${product.name}`);
    } else {
      createdProducts.push(existingProduct);
      console.log(`⏭️ Product already exists: ${productData.name}`);
    }
  }

  // Create sample customer
  const customer = await prisma.customer.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      name: "John Doe",
      email: "customer@example.com",
      phone: "+1234567890",
      address: "123 Main St, City, State 12345",
      hasAccount: false,
      eventBatch,
    },
  });

  console.log("✅ Sample customer created:", customer.email);

  // Create sample order for testing
  if (createdProducts.length > 0) {
    const orderNumber = `ORD-${Date.now()}`;
    await prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        customerName: "John Doe",
        customerEmail: "customer@example.com",
        customerPhone: "+1234567890",
        address: "123 Main St, City, State 12345",
        totalAmount: 179.98,
        status: "SHIPPED",
        paymentMethod: "Credit Card",
        shippingMethod: "Standard Shipping",
        notes: "Please handle with care",
        items: {
          create: [
            {
              productId: createdProducts[0].id,
              quantity: 1,
              price: 89.99,
            },
            {
              productId: createdProducts[1].id,
              quantity: 1,
              price: 89.99,
            },
          ],
        },
      },
    });

    console.log("✅ Sample order created:", orderNumber);
  }

  console.log("🎉 Database seed completed!");
  console.log("");
  console.log("🔑 Login credentials:");
  console.log("Admin: admin@skiftestudio.com / admin123");
  console.log("User:  user@skiftestudio.com / user123");
  console.log("");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
