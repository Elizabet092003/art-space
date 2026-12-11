import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db.js';
import { conflict, unauthorized } from '../errors.js';
import { parse } from '../validate.js';
import { asyncHandler } from '../middleware/error.js';
import { publicUser, requireAuth, signToken } from '../middleware/auth.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email('Некорректный адрес почты'),
  password: z.string().min(8, 'Минимум 8 символов'),
  firstName: z.string().min(2, 'Укажите имя'),
  lastName: z.string().min(2, 'Укажите фамилию')
});

const loginSchema = z.object({
  email: z.string().email('Некорректный адрес почты'),
  password: z.string().min(1, 'Введите пароль')
});

authRouter.post('/register', asyncHandler(async (req, res) => {
  const data = parse(registerSchema, req.body);
  const exists = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (exists) throw conflict('Эта почта уже зарегистрирована');
  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 10),
      firstName: data.firstName,
      lastName: data.lastName
    }
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}));

authRouter.post('/login', asyncHandler(async (req, res) => {
  const data = parse(loginSchema, req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (!user) throw unauthorized('Неверная почта или пароль');
  const ok = await bcrypt.compare(data.password, user.passwordHash);
  if (!ok) throw unauthorized('Неверная почта или пароль');
  res.cookie('token', signToken(user), { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 });
  res.json({ token: signToken(user), user: publicUser(user) });
}));

authRouter.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.status(204).end();
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

const patchSchema = z.object({
  firstName: z.string().min(2, 'Укажите имя').optional(),
  lastName: z.string().min(2, 'Укажите фамилию').optional(),
  phone: z.string().regex(/^\+7 \d{3} \d{3}-\d{2}-\d{2}$/, 'Формат: +7 999 123-45-67').nullable().optional(),
  city: z.string().max(80).nullable().optional(),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат: ГГГГ-ММ-ДД').nullable().optional()
});

authRouter.patch('/me', requireAuth, asyncHandler(async (req, res) => {
  const data = parse(patchSchema, req.body);
  const patch = { ...data };
  if (data.birthDate !== undefined) patch.birthDate = data.birthDate ? new Date(data.birthDate) : null;
  const user = await prisma.user.update({ where: { id: req.user.id }, data: patch });
  res.json({ user: publicUser(user) });
}));
