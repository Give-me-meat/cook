const express = require('express');
const { getDb, query, queryOne, run, insert } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function getOrderDetail(id) {
  const order = queryOne(`
    SELECT o.*, u.nickname as customer_name
    FROM orders o LEFT JOIN users u ON o.customer_id = u.id
    WHERE o.id = ?
  `, [id]);
  if (!order) return null;

  order.items = query(`
    SELECT oi.*, d.name as dish_name, d.image_url, c.icon as category_icon
    FROM order_items oi
    LEFT JOIN dishes d ON oi.dish_id = d.id
    LEFT JOIN categories c ON d.category_id = c.id
    WHERE oi.order_id = ?
  `, [order.id]);
  return order;
}

// 创建订单
router.post('/', authMiddleware, async (req, res) => {
  await getDb();
  const { items, note } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ code: 400, msg: '请至少选择一道菜哟 🐱' });
  }

  const orderId = insert(
    'INSERT INTO orders (customer_id, status, note) VALUES (?, ?, ?)',
    [req.user.id, 'pending', note || '']
  );

  for (const item of items) {
    run('INSERT INTO order_items (order_id, dish_id, quantity) VALUES (?, ?, ?)',
      [orderId, item.dish_id, item.quantity || 1]);
  }

  const order = getOrderDetail(orderId);
  res.json({ code: 0, data: order, msg: '下单成功！笨笨猪开始备菜啦 🐷✨' });
});

// 订单列表
router.get('/', authMiddleware, async (req, res) => {
  await getDb();
  const { status } = req.query;
  let sql = `SELECT o.*, u.nickname as customer_name FROM orders o LEFT JOIN users u ON o.customer_id = u.id`;
  const params = [];
  if (status) { sql += ' WHERE o.status = ?'; params.push(status); }
  sql += ' ORDER BY o.created_at DESC LIMIT 50';

  const orders = query(sql, params);
  for (const order of orders) {
    order.items = query(`
      SELECT oi.*, d.name as dish_name, d.image_url
      FROM order_items oi LEFT JOIN dishes d ON oi.dish_id = d.id
      WHERE oi.order_id = ?
    `, [order.id]);
  }
  res.json({ code: 0, data: orders });
});

// 订单详情
router.get('/:id', authMiddleware, async (req, res) => {
  await getDb();
  const order = getOrderDetail(req.params.id);
  if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
  res.json({ code: 0, data: order });
});

// 更新订单状态
router.put('/:id/status', authMiddleware, async (req, res) => {
  await getDb();
  const { id } = req.params;
  const { status } = req.body;
  const valid = ['pending', 'cooking', 'done', 'cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ code: 400, msg: '无效的状态值' });

  const order = queryOne('SELECT * FROM orders WHERE id = ?', [id]);
  if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });

  run("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?", [status, id]);
  const updated = getOrderDetail(id);
  res.json({ code: 0, data: updated, msg: '状态已更新 ✨' });
});

module.exports = router;
