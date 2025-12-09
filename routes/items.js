// routes/items.js
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { requireLogin } = require('./auth');

const prisma = new PrismaClient();
const router = express.Router();

// 一覧＋サマリー＋フィルタ
router.get('/', requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const { type = 'all', startDate = '', endDate = '' } = req.query;

  const where = { userId };

  if (type === 'income') where.type = 'income';
  if (type === 'expense') where.type = 'expense';

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) {
      const d = new Date(endDate);
      d.setHours(23, 59, 59, 999);
      where.createdAt.lte = d;
    }
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  let totalIncome = 0;
  let totalExpense = 0;
  items.forEach(item => {
    if (item.type === 'income') totalIncome += item.amount;
    if (item.type === 'expense') totalExpense += item.amount;
  });
  const balance = totalIncome - totalExpense;

  res.render('items/index', {
    items,
    totalIncome,
    totalExpense,
    balance,
    filter: { type, startDate, endDate },
  });
});

// 新規作成
router.post('/create', requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const { amount, type, event, memo, createdAt } = req.body;

  if (!amount || !type) {
    return res.redirect('/items');
  }

  await prisma.item.create({
    data: {
      userId,
      amount: parseInt(amount, 10),
      type,
      event: event || '',
      memo: memo || '',
      createdAt: createdAt ? new Date(createdAt) : undefined,
    },
  });

  res.redirect('/items');
});

// 詳細（クエリ param）
router.get('/detail', requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const id = parseInt(req.query.id, 10);
  if (!id) return res.redirect('/items');

  const item = await prisma.item.findFirst({ where: { id, userId } });
  if (!item) return res.redirect('/items');

  res.render('items/detail', { item, editMode: false });
});

// 編集フォーム
router.get('/:id/edit', requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const id = parseInt(req.params.id, 10);

  const item = await prisma.item.findFirst({ where: { id, userId } });
  if (!item) return res.redirect('/items');

  res.render('items/detail', { item, editMode: true });
});

// 編集更新
router.post('/:id/edit', requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const id = parseInt(req.params.id, 10);
  const { amount, type, event, memo, createdAt } = req.body;

  await prisma.item.updateMany({
    where: { id, userId },
    data: {
      amount: parseInt(amount, 10),
      type,
      event,
      memo,
      createdAt: createdAt ? new Date(createdAt) : undefined,
    },
  });

  res.redirect(`/items/detail?id=${id}`);
});

// 削除
router.post('/:id/delete', requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const id = parseInt(req.params.id, 10);

  await prisma.item.deleteMany({ where: { id, userId } });
  res.redirect('/items');
});

module.exports = router;