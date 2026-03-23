import prisma from '../config/prisma.js';

export async function getProducts(_req, res) {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' }
  });
  res.json(products);
}

export async function getProductById(req, res) {
  const productId = Number(req.params.id);

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
}

export async function addProduct(req, res) {
  const { name, price, image, description } = req.body;

  const product = await prisma.product.create({
    data: {
      name,
      price: Number(price),
      image,
      description,
      sellerId: req.user.id
    }
  });

  res.status(201).json(product);
}

export async function deleteProduct(req, res) {
  const productId = Number(req.params.id);

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (product.sellerId !== req.user.id) {
    return res.status(403).json({ message: 'Not allowed to delete this product' });
  }

  await prisma.product.delete({ where: { id: productId } });
  res.json({ message: 'Product deleted' });
}