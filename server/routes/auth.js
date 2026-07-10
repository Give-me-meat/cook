const express = require('express');
const axios = require('axios');
const { getDb, queryOne, insert, run } = require('../db');
const { generateToken, authMiddleware } = require('../middleware/auth');

const router = express.Router();

const APPID = process.env.WX_APPID || 'your_appid';
const SECRET = process.env.WX_SECRET || 'your_secret';

// 微信登录
router.post('/login', async (req, res) => {
  const { code, nickname, avatar_url } = req.body;
  if (!code) return res.status(400).json({ code: 400, msg: '缺少登录凭证' });

  try {
    const wxRes = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: { appid: APPID, secret: SECRET, js_code: code, grant_type: 'authorization_code' }
    });
    const { openid, errcode, errmsg } = wxRes.data;
    if (errcode) return res.status(400).json({ code: 400, msg: `微信登录失败: ${errmsg}` });

    await getDb();
    let user = queryOne('SELECT * FROM users WHERE openid = ?', [openid]);

    if (!user) {
      const id = insert(
        'INSERT INTO users (openid, nickname, role, avatar_url) VALUES (?, ?, ?, ?)',
        [openid, nickname || '新用户', 'customer', avatar_url || '']
      );
      user = queryOne('SELECT * FROM users WHERE id = ?', [id]);
    } else {
      run('UPDATE users SET nickname = ?, avatar_url = ? WHERE id = ?',
        [nickname || user.nickname, avatar_url || user.avatar_url, user.id]);
      user.nickname = nickname || user.nickname;
    }

    const token = generateToken(user);
    res.json({ code: 0, data: { token, user: { id: user.id, nickname: user.nickname, role: user.role, avatar_url: user.avatar_url } } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ code: 500, msg: '登录失败' });
  }
});

// 开发模式登录
router.post('/dev-login', async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ code: 400, msg: '请输入用户名' });

  await getDb();
  const devOpenid = `dev_${username}`;
  let user = queryOne('SELECT * FROM users WHERE openid = ?', [devOpenid]);

  if (!user) {
    const nicknames = { chef: '笨笨猪', girlfriend: '小猪宝' };
    const roles = { chef: 'chef', girlfriend: 'customer' };
    const id = insert(
      'INSERT INTO users (openid, nickname, role) VALUES (?, ?, ?)',
      [devOpenid, nicknames[username] || username, roles[username] || 'customer']
    );
    user = queryOne('SELECT * FROM users WHERE id = ?', [id]);
  }

  const token = generateToken(user);
  res.json({ code: 0, data: { token, user: { id: user.id, nickname: user.nickname, role: user.role, avatar_url: user.avatar_url } } });
});

router.get('/me', authMiddleware, async (req, res) => {
  await getDb();
  const user = queryOne('SELECT id, nickname, role, avatar_url FROM users WHERE id = ?', [req.user.id]);
  res.json({ code: 0, data: user });
});

module.exports = router;
