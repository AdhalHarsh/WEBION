import prisma from '../config/prisma.js';

async function getPopulatedCart(userId) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { updatedAt: 'desc' }
  });

  return {
    userId,
    items: items.map((item) => ({
      productId: item.product,
      quantity: item.quantity
    }))
  };
}

export async function getCart(req, res) {
  const cart = await getPopulatedCart(req.user.id);
  res.json(cart);
}

export async function addToCart(req, res) {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity || 1);

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const existingItem = await prisma.cartItem.findUnique({
    where: {
      userId_productId: {
        userId: req.user.id,
        productId
      }
    }
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity }
    });
  } else {
    await prisma.cartItem.create({
      data: {
        userId: req.user.id,
        productId,
        quantity
      }
    });
  }

  const cart = await getPopulatedCart(req.user.id);
  res.json(cart);
}

export async function updateCartQuantity(req, res) {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity);

  const existingItem = await prisma.cartItem.findUnique({
    where: {
      userId_productId: {
        userId: req.user.id,
        productId
      }
    }
  });

  if (!existingItem) {
    return res.status(404).json({ message: 'Item not found in cart' });
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: existingItem.id } });
  } else {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity }
    });
  }

  const cart = await getPopulatedCart(req.user.id);
  res.json(cart);
}

export async function removeFromCart(req, res) {
  const productId = Number(req.body.productId);

  const existingItem = await prisma.cartItem.findUnique({
    where: {
      userId_productId: {
        userId: req.user.id,
        productId
      }
    }
  });

  if (!existingItem) {
    return res.status(404).json({ message: 'Item not found in cart' });
  }

  await prisma.cartItem.delete({ where: { id: existingItem.id } });

  const cart = await getPopulatedCart(req.user.id);
  res.json(cart);
}