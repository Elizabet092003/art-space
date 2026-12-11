import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const day = (iso, time = '19:00') => new Date(iso + 'T' + time + ':00+03:00');

async function main() {
  await prisma.ticket.deleteMany();
  await prisma.session.deleteMany();
  await prisma.exhibition.deleteMany();
  await prisma.user.deleteMany();
  await prisma.museum.deleteMany();

  const admin = await prisma.user.create({
    data: {
      email: 'admin@artspace.ru',
      passwordHash: await bcrypt.hash('admin12345', 10),
      firstName: 'Марина', lastName: 'Пьянкова',
      role: 'ADMIN', city: 'Москва'
    }
  });

  const user = await prisma.user.create({
    data: {
      email: 'elizaveta@mail.ru',
      passwordHash: await bcrypt.hash('elizaveta2026', 10),
      firstName: 'Елизавета', lastName: 'Чернышева',
      phone: '+7 999 123-45-67', city: 'Москва',
      birthDate: new Date('2001-06-14')
    }
  });

  const museums = {};
  const museumData = [
    ['pushkin', 'ГМИИ им. А. С. Пушкина', 'Москва', 'Волхонка, 12', '/img/museums/wall.jpg'],
    ['tretyakov', 'Третьяковская галерея', 'Москва', 'Лаврушинский переулок, 10', '/img/museums/ball.jpg'],
    ['hermitage', 'Эрмитаж', 'Санкт-Петербург', 'Дворцовая площадь, 2', '/img/museums/seats.jpg'],
    ['mamm', 'МАММ', 'Москва', 'Остоженка, 16', '/img/museums/portrait.jpg'],
    ['russian', 'Русский музей', 'Санкт-Петербург', 'Инженерная, 4', '/img/museums/rose.jpg'],
    ['history', 'Государственный музей истории', 'Москва', 'Красная площадь, 1', '/img/museums/skull.jpg']
  ];
  for (const [key, title, city, address, image] of museumData) {
    museums[key] = await prisma.museum.create({ data: { title, city, address, image } });
  }

  const exhibitions = [
    {
      slug: 'epoha-vozrozhdeniya-portret-i-vlast',
      title: 'Эпоха Возрождения. Портрет и власть',
      description: 'Портрет эпохи Возрождения — это не просто изображение человека, а инструмент власти и репутации. На выставке собраны 42 произведения из шести собраний: от парадных портретов до интимных набросков.',
      museumId: museums.pushkin.id, start: '2026-02-12', end: '2026-04-30',
      price: 600, hall: '14', image: '/img/exhibitions/dante.jpg',
      sessions: [['2026-02-18', '19:00', 14], ['2026-02-21', '12:30', 14], ['2026-02-25', '17:00', 15]]
    },
    {
      slug: 'igra-sveta-natyurmort',
      title: 'Игра света. Натюрморт в живописи',
      description: 'Натюрморт как разговор о времени: от голландского vanitas до современных интерпретаций. 38 работ, шесть залов, отдельная линия — реставрационные исследования.',
      museumId: museums.tretyakov.id, start: '2026-03-03', end: '2026-05-19',
      price: 450, hall: '7', image: '/img/exhibitions/wine.jpg',
      sessions: [['2026-03-03', '18:00', 7], ['2026-03-07', '13:00', 7], ['2026-03-14', '19:30', 8]]
    },
    {
      slug: 'tishina-i-zhest-novyy-portret',
      title: 'Тишина и жест. Новый портрет',
      description: 'Современный портрет отказался от сходства в пользу состояния. В экспозиции — живопись, фотография и видеоарт художников последних десяти лет.',
      museumId: museums.mamm.id, start: '2026-01-20', end: '2026-03-08',
      price: 400, hall: '2', image: '/img/exhibitions/portrait.jpg',
      sessions: [['2026-01-24', '19:00', 2], ['2026-02-01', '16:30', 2], ['2026-02-14', '18:00', 3]]
    },
    {
      slug: 'shut-i-maska-smeh-v-iskusstve',
      title: 'Шут и маска. Смех в искусстве',
      description: 'От средневековых шутов до дадаистов: как смех становится инструментом критики. Более 60 экспонатов, включая графику из запасников.',
      museumId: museums.hermitage.id, start: '2026-04-05', end: '2026-07-12',
      price: 700, hall: '12', image: '/img/exhibitions/jester.jpg',
      sessions: [['2026-04-09', '18:00', 12], ['2026-04-18', '14:00', 12], ['2026-05-02', '19:00', 13]]
    },
    {
      slug: 'roza-i-ship-zhenskie-obrazy',
      title: 'Роза и шип. Женские образы',
      description: 'Выставка о женских образах в русском искусстве: от парадного портрета XVIII века до работ современных художниц. 38 произведений из собрания музея.',
      museumId: museums.russian.id, start: '2026-02-14', end: '2026-04-26',
      price: 500, hall: '14', image: '/img/exhibitions/rose.jpg',
      sessions: [['2026-02-14', '19:00', 14], ['2026-02-22', '15:00', 14], ['2026-03-01', '18:30', 15]]
    },
    {
      slug: 'memento-mori-zhizn-i-smert',
      title: 'Memento mori. Жизнь и смерть',
      description: 'Разговор о конечности в европейской живописи: череп, свеча, песочные часы. 44 работы из собраний России и Европы, аудиогид в комплекте.',
      museumId: museums.history.id, start: '2026-03-01', end: '2026-05-31',
      price: 550, hall: '5', image: '/img/exhibitions/skull.jpg',
      sessions: [['2026-03-01', '17:00', 5], ['2026-03-08', '12:00', 5], ['2026-03-15', '19:00', 6]]
    }
  ];

  const createdSessions = [];
  for (const e of exhibitions) {
    const created = await prisma.exhibition.create({
      data: {
        slug: e.slug, title: e.title, description: e.description,
        museumId: e.museumId,
        startDate: day(e.start, '00:00'), endDate: day(e.end, '00:00'),
        price: e.price, hall: e.hall, status: 'PUBLISHED', type: 'TEMPORARY', image: e.image,
        sessions: {
          create: e.sessions.map(([d, t, hall]) => ({
            startsAt: day(d, t), hall: String(hall), price: e.price, seatsTotal: 40, seatsLeft: 40
          }))
        }
      },
      include: { sessions: { orderBy: { startsAt: 'asc' } } }
    });
    createdSessions.push(created.sessions);
  }


  const extra = [
    { slug: 'portret-v-interere', title: 'Портрет в интерьере',
      description: 'Как обстановка говорит о человеке: дворцовые залы, кабинеты и мастерские на портретах XVII–XX веков. 36 работ, включая мебель из фондов.',
      museumKey: 'hermitage', start: '2026-05-01', end: '2026-07-30', price: 650, hall: '18', image: '/img/exhibitions/ball.jpg',
      sessions: [['2026-05-05', '18:00', 18], ['2026-05-16', '13:00', 18]] },
    { slug: 'cvety-i-vremya', title: 'Цветы и время',
      description: 'Цветочный натюрморт от XVII века до наших дней: символ, роскошь и напоминание о быстротечности. 44 произведения из собрания музея.',
      museumKey: 'russian', start: '2026-03-15', end: '2026-05-25', price: 420, hall: '6', image: '/img/exhibitions/flowers.jpg',
      sessions: [['2026-03-20', '17:00', 6], ['2026-04-02', '19:00', 6]] },
    { slug: 'teatr-i-zhivopis', title: 'Театр и живопись',
      description: 'Сцена как сюжет: эскизы декораций, костюмы и портреты актёров. Совместный проект с театральными музеями.',
      museumKey: 'pushkin', start: '2026-04-20', end: '2026-06-15', price: 550, hall: '11', image: '/img/exhibitions/seats.jpg',
      sessions: [['2026-04-24', '19:00', 11], ['2026-05-08', '16:00', 11]] },
    { slug: 'shahmaty-v-iskusstve', title: 'Шахматы в искусстве',
      description: 'Игра как метафора: от средневековых миниатюр до современных медиа. Интерактивная зона с шахматными задачами.',
      museumKey: 'mamm', start: '2026-02-05', end: '2026-04-05', price: 380, hall: '3', image: '/img/exhibitions/chess.jpg',
      sessions: [['2026-02-10', '18:30', 3], ['2026-02-21', '14:00', 3]] },
    { slug: 'kot-v-masterskoy', title: 'Кот в мастерской',
      description: 'Домашние любимцы в живописи и графике: от голландских натюрмортов до советских плакатов. Выставка для всей семьи.',
      museumKey: 'history', start: '2026-01-15', end: '2026-03-20', price: 350, hall: '7', image: '/img/exhibitions/cat.jpg',
      sessions: [['2026-01-20', '12:00', 7], ['2026-02-01', '15:00', 7]] },
    { slug: 'svechi-i-polumrak', title: 'Свечи и полумрак',
      description: 'Свет как художественный приём: камерные сцены, интерьеры и натюрморты при свечах. Аудиогид с записью скрипки.',
      museumKey: 'russian', start: '2026-06-01', end: '2026-08-31', price: 480, hall: '4', image: '/img/exhibitions/candles.jpg',
      sessions: [['2026-06-05', '20:00', 4], ['2026-06-19', '18:30', 4]] }
  ];

  for (const e of extra) {
    const museumId = museums[e.museumKey].id;
    await prisma.exhibition.create({
      data: {
        slug: e.slug, title: e.title, description: e.description, museumId,
        startDate: day(e.start, '00:00'), endDate: day(e.end, '00:00'),
        price: e.price, hall: e.hall, status: 'PUBLISHED', type: 'TEMPORARY', image: e.image,
        sessions: { create: e.sessions.map(([d, t, hall]) => ({ startsAt: day(d, t), hall: String(hall), price: e.price, seatsTotal: 40, seatsLeft: 40 })) }
      }
    });
  }

  // черновик для админки
  await prisma.exhibition.create({
    data: {
      slug: 'chernovik-novyy-proekt',
      title: 'Новый проект. Черновик',
      description: 'Черновая карточка для проверки редактора: её не видно в каталоге, пока статус не станет «Опубликовано».',
      museumId: museums.pushkin.id,
      startDate: day('2026-06-01', '00:00'), endDate: day('2026-08-01', '00:00'),
      price: 400, hall: '9', status: 'DRAFT', type: 'TEMPORARY', image: '/img/exhibitions/flowers.jpg'
    }
  });

  // билеты демо-пользователя
  const t1 = createdSessions[0][0];
  const t2 = createdSessions[1][1];
  const t3 = createdSessions[2][0];

  await prisma.ticket.createMany({
    data: [
      { code: 'AS-4128-KLMN', email: user.email, userId: user.id, sessionId: t1.id, quantity: 1, total: 600, status: 'ACTIVE' },
      { code: 'AS-4129-PQRS', email: user.email, userId: user.id, sessionId: t2.id, quantity: 1, total: 450, status: 'ACTIVE' },
      { code: 'AS-4130-TUVW', email: user.email, userId: user.id, sessionId: t3.id, quantity: 1, total: 400, status: 'CANCELLED' }
    ]
  });

  console.log('seed ok: museums=' + museumData.length + ', exhibitions=' + (exhibitions.length + extra.length + 1) + ', admin=' + admin.email + ', user=' + user.email);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
