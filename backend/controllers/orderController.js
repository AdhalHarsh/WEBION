import prisma from '../config/prisma.js';

export async function placeOrder(req, res) {
  const {
    fullName = '', phone = '', address = '', city = '',
    state = '', pincode = '', paymentMethod = 'cod',
    // optional: buy-now single product (bypasses cart)
    buyNowProductId, buyNowQuantity = 1,
  } = req.body;

  let products;
  let totalPrice;

  if (buyNowProductId) {
    // Direct buy-now — single product, skip cart
    const product = await prisma.product.findUnique({ where: { id: Number(buyNowProductId) } });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    products = [{ productId: product.id, name: product.name, price: product.price, quantity: Number(buyNowQuantity) }];
    totalPrice = product.price * Number(buyNowQuantity);
  } else {
    // Cart checkout
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { product: true },
    });
    if (!cartItems.length) return res.status(400).json({ message: 'Cart is empty' });
    products = cartItems.map(item => ({
      productId: item.productId,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    }));
    totalPrice = products.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        userId: req.user.id,
        totalPrice,
        status: 'confirmed',
        fullName, phone, address, city, state, pincode, paymentMethod,
        items: { create: products },
      },
      include: { items: true },
    });

    // Only clear cart for cart-based orders
    if (!buyNowProductId) {
      await tx.cartItem.deleteMany({ where: { userId: req.user.id } });
    }

    return created;
  });

  res.status(201).json(order);
}

export async function getOrders(req, res) {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(orders);
}
