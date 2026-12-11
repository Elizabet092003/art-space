import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { conflict, notFound } from '../errors.js';
import { parse } from '../validate.js';
import { asyncHandler } from '../middleware/error.js';
import { requireAdmin, optionalAuth } from '../middleware/auth.js';

export const exhibitionsRouter = Router();

const TRANSLIT = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' };
export function slugify(title) {
  return title.toLowerCase().split('').map((ch) => TRANSLIT[ch] !== undefined ? TRANSLIT[ch] : ch)
    .join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'vystavka';
}

const listSchema = z.object({
  q: z.string().trim().optional(),
  museum: z.string().optional(),
  type: z.enum(['TEMPORARY', 'PERMANENT']).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  sort: z.enum(['date', 'price', 'title']).default('date'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12)
});

exhibitionsRouter.get('/', asyncHandler(async (req, res) => {
  const f = parse(listSchema, req.query);
  const where = { status: 'PUBLISHED' };
  if (f.q) where.title = { contains: f.q, mode: 'insensitive' };
  if (f.museum) where.museumId = f.museum;
  if (f.type) where.type = f.type;
  if (f.maxPrice) where.price = { lte: f.maxPrice };
  if (f.from || f.to) {
    where.startDate = {};
    where.endDate = {};
    if (f.to) where.startDate.lte = new Date(f.to);
    if (f.from) where.endDate.gte = new Date(f.from);
  }
  const orderBy = f.sort === 'price' ? { price: 'asc' } : f.sort === 'title' ? { title: 'asc' } : { startDate: 'asc' };

  const [total, items, museums] = await Promise.all([
    prisma.exhibition.count({ where }),
    prisma.exhibition.findMany({
      where, orderBy,
      skip: (f.page - 1) * f.pageSize,
      take: f.pageSize,
      include: { museum: true, sessions: { select: { seatsLeft: true } } }
    }),
    prisma.museum.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } })
  ]);

  res.json({
    items: items.map((e) => ({
      id: e.id, slug: e.slug, title: e.title,
      museum: { id: e.museum.id, title: e.museum.title },
      startDate: e.startDate, endDate: e.endDate, price: e.price, type: e.type,
      image: e.image,
      sessionsLeft: e.sessions.reduce((n, s) => n + (s.seatsLeft > 0 ? 1 : 0), 0)
    })),
    total, page: f.page, pageSize: f.pageSize,
    filters: { museums, priceRange: { min: 0, max: 1000 } }
  });
}));

const detail = (e) => ({
  id: e.id, slug: e.slug, title: e.title, description: e.description,
  museum: { id: e.museum.id, title: e.museum.title, city: e.museum.city, address: e.museum.address },
  startDate: e.startDate, endDate: e.endDate, price: e.price, hall: e.hall,
  type: e.type, status: e.status, image: e.image,
  sessions: (e.sessions || []).map((s) => ({ id: s.id, startsAt: s.startsAt, hall: s.hall, price: s.price, seatsLeft: s.seatsLeft }))
});

exhibitionsRouter.get('/:id', asyncHandler(async (req, res) => {
  const e = await prisma.exhibition.findFirst({
    where: { OR: [{ id: req.params.id }, { slug: req.params.id }] },
    include: { museum: true, sessions: { orderBy: { startsAt: 'asc' } } }
  });
  if (!e) throw notFound('Выставка не найдена');
  res.json(detail(e));
}));

/* ---------- админ ---------- */

export const adminRouter = Router();

const writeSchema = z.object({
  title: z.string().min(3, 'Минимум 3 символа'),
  description: z.string().min(10, 'Минимум 10 символов'),
  museumId: z.string().min(1, 'Выберите музей'),
  startDate: z.string(),
  endDate: z.string(),
  price: z.coerce.number().int().min(0),
  hall: z.string().max(20).nullable().optional(),
  type: z.enum(['TEMPORARY', 'PERMANENT']).default('TEMPORARY'),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  image: z.string().nullable().optional()
});

adminRouter.get('/exhibitions', requireAdmin, asyncHandler(async (req, res) => {
  const items = await prisma.exhibition.findMany({
    orderBy: { createdAt: 'desc' },
    include: { museum: true, _count: { select: { sessions: true } } }
  });
  res.json({
    items: items.map((e) => ({
      id: e.id, title: e.title, museum: e.museum.title, status: e.status, type: e.type,
      startDate: e.startDate, endDate: e.endDate, price: e.price, sessions: e._count.sessions
    }))
  });
}));

adminRouter.post('/exhibitions', requireAdmin, asyncHandler(async (req, res) => {
  const data = parse(writeSchema, req.body);
  const base = slugify(data.title);
  let slug = base;
  let n = 1;
  while (await prisma.exhibition.findUnique({ where: { slug } })) slug = base + '-' + ++n;
  const created = await prisma.exhibition.create({
    data: {
      ...data,
      slug,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate)
    },
    include: { museum: true, sessions: true }
  });
  res.status(201).json({ exhibition: detail(created) });
}));

adminRouter.patch('/exhibitions/:id', requireAdmin, asyncHandler(async (req, res) => {
  const data = parse(writeSchema.partial(), req.body);
  const patch = { ...data };
  if (data.startDate) patch.startDate = new Date(data.startDate);
  if (data.endDate) patch.endDate = new Date(data.endDate);
  const updated = await prisma.exhibition.update({
    where: { id: req.params.id },
    data: patch,
    include: { museum: true, sessions: true }
  });
  res.json({ exhibition: detail(updated) });
}));

adminRouter.delete('/exhibitions/:id', requireAdmin, asyncHandler(async (req, res) => {
  const sold = await prisma.ticket.count({ where: { session: { exhibitionId: req.params.id } } });
  if (sold > 0) throw conflict('У выставки есть проданные билеты — удаление запрещено');
  await prisma.exhibition.delete({ where: { id: req.params.id } });
  res.status(204).end();
}));
