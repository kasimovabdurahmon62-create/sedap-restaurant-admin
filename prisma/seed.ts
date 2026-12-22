import {
  PrismaClient,
  Role,
  Currency,
  OrderStatus,
  CalendarEventType,
  ChatSenderType,
  PaymentProvider,
  TransactionStatus,
  TransactionType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function ensureCategory(restaurantId: string, name: string, sortOrder: number) {
  const existing = await prisma.category.findFirst({
    where: { restaurantId, name },
  });
  if (existing) return existing;
  return prisma.category.create({
    data: { restaurantId, name, sortOrder },
  });
}

async function ensureMenuItem(params: {
  restaurantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  isAvailable?: boolean;
}) {
  const existing = await prisma.menuItem.findFirst({
    where: { restaurantId: params.restaurantId, name: params.name },
  });
  if (existing) return existing;
  return prisma.menuItem.create({
    data: {
      restaurantId: params.restaurantId,
      categoryId: params.categoryId,
      name: params.name,
      description: params.description,
      price: params.price,
      isAvailable: params.isAvailable ?? true,
    },
  });
}

async function main() {
  const passwordHash = await bcrypt.hash("Admin123!", 10);

  // 1. Platform Super Admin
  await prisma.user.upsert({
    where: { email: "superadmin@sedap.uz" },
    update: {},
    create: {
      email: "superadmin@sedap.uz",
      fullName: "Platform Super Admin",
      passwordHash,
      role: Role.SUPER_ADMIN,
      restaurantId: null,
    },
  });

  // 2. Primary Tenant: Sedap Tashkent
  const sedap = await prisma.restaurant.upsert({
    where: { slug: "sedap-tashkent" },
    update: {},
    create: {
      name: "Sedap Bistro Tashkent",
      slug: "sedap-tashkent",
      currency: Currency.UZS,
      timezone: "Asia/Tashkent",
      isActive: true,
    },
  });

  // Secondary Tenant: Osh Markazi
  const oshMarkazi = await prisma.restaurant.upsert({
    where: { slug: "osh-markazi" },
    update: {},
    create: {
      name: "Osh Markazi",
      slug: "osh-markazi",
      currency: Currency.UZS,
      timezone: "Asia/Tashkent",
      isActive: true,
    },
  });

  // 3. Staff Users
  const staffSeeds = [
    { email: "admin@sedap.uz", fullName: "Azizbek Karimov", role: Role.RESTAURANT_ADMIN, restaurantId: sedap.id },
    { email: "cashier@sedap.uz", fullName: "Dilnoza Rahimova", role: Role.CASHIER, restaurantId: sedap.id },
    { email: "chef@sedap.uz", fullName: "Jamshid Tursunov", role: Role.CHEF, restaurantId: sedap.id },
    { email: "courier@sedap.uz", fullName: "Sardor Alimov", role: Role.COURIER, restaurantId: sedap.id },
    { email: "admin@oshmarkazi.uz", fullName: "Bekzod Umarov", role: Role.RESTAURANT_ADMIN, restaurantId: oshMarkazi.id },
  ];

  for (const s of staffSeeds) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email,
        fullName: s.fullName,
        passwordHash,
        role: s.role,
        restaurantId: s.restaurantId,
      },
    });
  }

  const courier = await prisma.user.findUniqueOrThrow({ where: { email: "courier@sedap.uz" } });

  // 4. Wallets
  const sedapWallet = await prisma.wallet.upsert({
    where: { restaurantId: sedap.id },
    update: {},
    create: { restaurantId: sedap.id, balance: 0, currency: Currency.UZS },
  });

  await prisma.wallet.upsert({
    where: { restaurantId: oshMarkazi.id },
    update: {},
    create: { restaurantId: oshMarkazi.id, balance: 150000, currency: Currency.UZS },
  });

  // 5. Rich Categories & 20 Menu Items for Sedap (idempotent per name)
  const burgers = await ensureCategory(sedap.id, "Burgers", 1);
  const mains = await ensureCategory(sedap.id, "Main Dishes", 2);
  const pizza = await ensureCategory(sedap.id, "Pizza & Flatbreads", 3);
  const salads = await ensureCategory(sedap.id, "Salads", 4);
  const appetizers = await ensureCategory(sedap.id, "Appetizers & Sides", 5);
  const desserts = await ensureCategory(sedap.id, "Desserts", 6);
  const drinks = await ensureCategory(sedap.id, "Beverages", 7);

  const burgerItem = await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: burgers.id,
    name: "Sedap Double Smash Burger",
    description: "Grilled prime beef patties, aged cheddar, caramelized onions, house sauce.",
    price: 78000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: burgers.id,
    name: "Smoky Truffle Chicken Burger",
    description: "Crispy chicken thigh, black truffle mayo, pickled slaw, toasted brioche bun.",
    price: 68000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: burgers.id,
    name: "BBQ Angus Brioche Melt",
    description: "180g chargrilled Angus patty, smoked turkey bacon, crispy onion rings.",
    price: 86000,
  });

  const plovItem = await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: mains.id,
    name: "Tashkent Wedding Plov",
    description: "Slow-cooked basmati rice with tender beef, yellow carrots, chickpeas, and quail egg.",
    price: 65000,
  });
  const steakItem = await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: mains.id,
    name: "Herb Grilled Ribeye",
    description: "Juicy ribeye steak served with roasted baby potatoes and peppercorn glaze.",
    price: 165000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: mains.id,
    name: "Honey Glazed Grilled Salmon",
    description: "Norwegian salmon fillet, asparagus spears, saffron risotto, citrus butter.",
    price: 148000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: mains.id,
    name: "Charcoal Lamb Shashlik Platter",
    description: "3 marinated lamb skewers, sumac red onions, warm tandoor flatbread, adjika.",
    price: 112000,
  });

  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: pizza.id,
    name: "Wood-Fired Pepperoni Classico",
    description: "72-hour fermented sourdough crust, San Marzano tomato, mozzarella, beef pepperoni.",
    price: 92000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: pizza.id,
    name: "Four Cheese & Truffle Pide",
    description: "Mozzarella, gorgonzola, parmesan, ricotta, wild oregano, truffle drizzle.",
    price: 88000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: pizza.id,
    name: "Margherita Burrata Fresca",
    description: "Fresh creamy burrata, sweet basil leaves, cherry tomatoes, cold-pressed olive oil.",
    price: 84000,
  });

  const saladItem = await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: salads.id,
    name: "Crispy Caesar Salad",
    description: "Romaine hearts, parmesan crisps, grilled chicken breast, classic dressing.",
    price: 52000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: salads.id,
    name: "Mediterranean Avocado Bowl",
    description: "Quinoa, Hass avocado, roasted chickpeas, feta cheese, lemon-herb vinaigrette.",
    price: 58000,
  });

  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: appetizers.id,
    name: "Truffle Parmesan Fries",
    description: "Crispy golden shoestring fries tossed in white truffle oil, parsley, and parmesan.",
    price: 34000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: appetizers.id,
    name: "Crispy Dynamite Shrimps",
    description: "Tempura tiger prawns glazed in spicy sweet chili-garlic aioli on mixed greens.",
    price: 74000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: appetizers.id,
    name: "Warm Cheese & Garlic Samsa Trio",
    description: "Flaky baked puff pastry filled with minced beef, caramelized onion, and herbs.",
    price: 42000,
  });

  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: desserts.id,
    name: "San Sebastian Burnt Cheesecake",
    description: "Caramelized Basque cheesecake served with warm Belgian dark chocolate sauce.",
    price: 56000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: desserts.id,
    name: "Pistachio Baklava & Vanilla Gelato",
    description: "Crisp layered filo pastry soaked in blossom syrup with artisan vanilla scoop.",
    price: 48000,
  });

  const drinkItem = await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: drinks.id,
    name: "Fresh Berry Lemonade",
    description: "Chilled house-pressed lemon juice with wild berries and mint.",
    price: 24000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: drinks.id,
    name: "Iced Caramel Matcha Latte",
    description: "Ceremonial-grade Uji matcha whisked over oat milk and light salted caramel.",
    price: 32000,
  });
  await ensureMenuItem({
    restaurantId: sedap.id,
    categoryId: drinks.id,
    name: "Moroccan Spiced Mint Tea Pot",
    description: "Fresh spearmint leaves, green gunpowder tea, citrus peel, wildflower honey.",
    price: 28000,
  });

  // 6. Orders across workflow statuses (only seed if no orders exist yet)
  const existingOrderCount = await prisma.order.count({ where: { restaurantId: sedap.id } });
  if (existingOrderCount === 0) {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const sampleOrders = [
      {
        orderNumber: "ORD-1001",
        customerName: "Malika Yunusova",
        customerPhone: "+998901112233",
        status: OrderStatus.DELIVERED,
        courierId: courier.id,
        createdAt: new Date(now - 5 * dayMs),
        items: [
          { menuItem: burgerItem, quantity: 2 },
          { menuItem: drinkItem, quantity: 2 },
        ],
      },
      {
        orderNumber: "ORD-1002",
        customerName: "Timur Akhmedov",
        customerPhone: "+998902223344",
        status: OrderStatus.DELIVERED,
        courierId: courier.id,
        createdAt: new Date(now - 3 * dayMs),
        items: [
          { menuItem: steakItem, quantity: 1 },
          { menuItem: saladItem, quantity: 1 },
        ],
      },
      {
        orderNumber: "ORD-1003",
        customerName: "Jasur Normatov",
        customerPhone: "+998903334455",
        status: OrderStatus.DELIVERED,
        courierId: courier.id,
        createdAt: new Date(now - 1 * dayMs),
        items: [{ menuItem: plovItem, quantity: 3 }],
      },
      {
        orderNumber: "ORD-1004",
        customerName: "Madina Saidova",
        customerPhone: "+998904445566",
        status: OrderStatus.ON_DELIVERY,
        courierId: courier.id,
        createdAt: new Date(now - 3 * 60 * 60 * 1000),
        items: [
          { menuItem: burgerItem, quantity: 1 },
          { menuItem: saladItem, quantity: 1 },
        ],
      },
      {
        orderNumber: "ORD-1005",
        customerName: "Otabek Rakhimov",
        customerPhone: "+998905556677",
        status: OrderStatus.PREPARING,
        courierId: null,
        createdAt: new Date(now - 45 * 60 * 1000),
        items: [{ menuItem: steakItem, quantity: 2 }],
      },
      {
        orderNumber: "ORD-1006",
        customerName: "Nodira Kamilova",
        customerPhone: "+998906667788",
        status: OrderStatus.PENDING,
        courierId: null,
        createdAt: new Date(now - 15 * 60 * 1000),
        items: [
          { menuItem: plovItem, quantity: 2 },
          { menuItem: drinkItem, quantity: 2 },
        ],
      },
      {
        orderNumber: "ORD-1007",
        customerName: "Rustam Sobirov",
        customerPhone: "+998907778899",
        status: OrderStatus.CANCELLED,
        courierId: null,
        createdAt: new Date(now - 2 * dayMs),
        items: [{ menuItem: burgerItem, quantity: 1 }],
      },
    ];

    let walletBalance = 0;
    for (const o of sampleOrders) {
      const totalAmount = o.items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
      const createdOrder = await prisma.order.create({
        data: {
          restaurantId: sedap.id,
          orderNumber: o.orderNumber,
          customerName: o.customerName,
          customerPhone: o.customerPhone,
          status: o.status,
          courierId: o.courierId,
          totalAmount,
          createdAt: o.createdAt,
          items: {
            create: o.items.map((i) => ({
              menuItemId: i.menuItem.id,
              quantity: i.quantity,
              unitPrice: i.menuItem.price,
            })),
          },
        },
      });

      if (o.status === OrderStatus.DELIVERED) {
        walletBalance += totalAmount;
        await prisma.walletTransaction.create({
          data: {
            walletId: sedapWallet.id,
            orderId: createdOrder.id,
            type: TransactionType.CREDIT,
            amount: totalAmount,
            provider: PaymentProvider.INTERNAL,
            status: TransactionStatus.COMPLETED,
            note: `Order ${o.orderNumber} delivered`,
            createdAt: o.createdAt,
          },
        });
      }
    }

    await prisma.wallet.update({
      where: { id: sedapWallet.id },
      data: { balance: walletBalance },
    });

    // 7. Calendar Events
    await prisma.calendarEvent.createMany({
      data: [
        {
          restaurantId: sedap.id,
          type: CalendarEventType.RESERVATION,
          title: "VIP Table #4 — Corporate Lunch (6 guests)",
          guestCount: 6,
          startsAt: new Date(now + 2 * 60 * 60 * 1000),
          endsAt: new Date(now + 4 * 60 * 60 * 1000),
          status: "CONFIRMED",
        },
        {
          restaurantId: sedap.id,
          type: CalendarEventType.ORDER_SCHEDULE,
          title: "Scheduled Catering Batch — 25 Plov Boxes",
          guestCount: 25,
          startsAt: new Date(now + dayMs),
          endsAt: new Date(now + dayMs + 2 * 60 * 60 * 1000),
          status: "SCHEDULED",
        },
        {
          restaurantId: sedap.id,
          type: CalendarEventType.KITCHEN_DELIVERY,
          title: "Evening Courier Shift Dispatch",
          startsAt: new Date(now + 5 * 60 * 60 * 1000),
          endsAt: new Date(now + 8 * 60 * 60 * 1000),
          status: "SCHEDULED",
        },
      ],
    });

    // 8. Chat Conversations & Messages
    const conv1 = await prisma.chatConversation.create({
      data: {
        restaurantId: sedap.id,
        customerName: "Malika Yunusova",
        customerRef: "+998901112233",
        status: "OPEN",
      },
    });
    await prisma.chatMessage.createMany({
      data: [
        {
          conversationId: conv1.id,
          senderType: ChatSenderType.CUSTOMER,
          body: "Hello! Could you please add extra house sauce to my burger order?",
        },
        {
          conversationId: conv1.id,
          senderType: ChatSenderType.STAFF,
          body: "Hi Malika! Sure thing, we have notified the kitchen.",
        },
      ],
    });

    const conv2 = await prisma.chatConversation.create({
      data: {
        restaurantId: sedap.id,
        customerName: "Otabek Rakhimov",
        customerRef: "+998905556677",
        status: "OPEN",
      },
    });
    await prisma.chatMessage.create({
      data: {
        conversationId: conv2.id,
        senderType: ChatSenderType.CUSTOMER,
        body: "How long until ORD-1005 is ready for delivery?",
      },
    });
  }

  // Secondary tenant menu
  const oshCat = await ensureCategory(oshMarkazi.id, "Signature Plov", 1);
  await ensureMenuItem({
    restaurantId: oshMarkazi.id,
    categoryId: oshCat.id,
    name: "Samarkand Zigir Plov",
    description: "Traditional Samarkand style plov cooked in flaxseed oil.",
    price: 70000,
  });
  await ensureMenuItem({
    restaurantId: oshMarkazi.id,
    categoryId: oshCat.id,
    name: "Bukhara Oshi Sofi",
    description: "Copper-cauldron layered rice with tender lamb, raisins, and golden carrots.",
    price: 76000,
  });

  console.log("[seed] Sedap multi-tenant database seeded successfully (20+ menu items).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
