import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import generateToken from '../utils/generateToken.js';

function formatUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export async function signup(req, res) {
  const { name, email, password, role } = req.body;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: role === 'seller' ? 'seller' : 'customer'
    }
  });

  res.status(201).json({
    message: 'Signup successful',
    token: generateToken(user.id),
    user: formatUser(user)
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({
    message: 'Login successful',
    token: generateToken(user.id),
    user: formatUser(user)
  });
}

export function logout(_req, res) {
  res.json({ message: 'Logout successful. Remove token on client.' });
}