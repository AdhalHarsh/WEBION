/**
 * seed.js — Run once to populate the database with a seller + glasses products
 * Usage: node seed.js
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const prisma = new PrismaClient();

const SELLER = {
  name: 'Webion Store',
  email: 'seller@webion.com',
  password: 'seller123',
  role: 'seller',
};

const PRODUCTS = [
  {
    name: 'Classic Aviator Sunglasses',
    price: 49,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
    description: 'Timeless gold-frame aviators with UV400 polarized lenses. Lightweight metal frame fits all face shapes.',
  },
  {
    name: 'Wayfarer Black Frames',
    price: 59,
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    description: 'Bold acetate wayfarer frames in matte black. A classic style that never goes out of fashion.',
  },
  {
    name: 'Round Tortoise Glasses',
    price: 69,
    image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=800&q=80',
    description: 'Vintage-inspired round frames in tortoise shell pattern. Perfect for oval and heart-shaped faces.',
  },
  {
    name: 'Cat-Eye Rose Gold',
    price: 79,
    image: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=800&q=80',
    description: 'Elegant cat-eye frames with rose gold metal accents. Flatters square and round face shapes.',
  },
  {
    name: 'Rimless Silver Frames',
    price: 89,
    image: 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&w=800&q=80',
    description: 'Ultra-lightweight rimless frames with silver titanium temples. Minimalist design for a clean look.',
  },
  {
    name: 'Blue Light Blocking Glasses',
    price: 39,
    image: 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=800&q=80',
    description: 'Anti-blue light glasses for screen use. Reduces eye strain during long work or gaming sessions.',
  },
];

async function main() {
  console.log('🌱 Seeding database...');

  // Upsert seller
  const hashed = await bcrypt.hash(SELLER.password, 10);
  const seller = await prisma.user.upsert({
    where: { email: SELLER.email },
    update: {},
    create: { ...SELLER, password: hashed },
  });
  console.log(`✅ Seller: ${seller.email} (id: ${seller.id})`);

  // Clear existing products from this seller
  await prisma.product.deleteMany({ where: { sellerId: seller.id } });

  // Insert products
  for (const p of PRODUCTS) {
    const created = await prisma.product.create({
      data: { ...p, sellerId: seller.id },
    });
    console.log(`  📦 ${created.name} — $${created.price}`);
  }

  console.log('\n✅ Seed complete!');
  console.log('   Seller login → email: seller@webion.com  password: seller123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
