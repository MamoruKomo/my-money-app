// routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const router = express.Router();

// セッションにユーザーがいなければログインページへリダイレクトするミドルウェア
const requireLogin = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  next();
};

// GET /login
router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

// POST /login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // メールアドレスでユーザー検索
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return res.render('login', { error: 'メールアドレスまたはパスワードが違います。' });
  }

  // パスワードチェック
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return res.render('login', { error: 'メールアドレスまたはパスワードが違います。' });
  }

  // ログイン成功 → セッションにユーザーIDを保存
  req.session.userId = user.id;
  res.redirect('/items');
});

// GET /register
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

// POST /register
router.post('/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.render('register', { error: 'メールとパスワードは必須です。' });
  }

  // すでに登録済みかチェック
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return res.render('register', { error: 'このメールアドレスは既に登録されています。' });
  }

  // パスワードハッシュ化
  const hash = await bcrypt.hash(password, 10);

  // 新規ユーザー作成
  await prisma.user.create({
    data: { email, password: hash },
  });

  // 登録後はログインページへ
  res.redirect('/login');
});

// GET /logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
module.exports.requireLogin = requireLogin;
