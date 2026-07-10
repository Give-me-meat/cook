const express = require('express');
const multer = require('multer');
const path = require('path');
const { getDb, query, queryOne, run, insert } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const DATA_DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname, '..');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `dish_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// 分类列表
router.get('/categories', authMiddleware, async (req, res) => {
  await getDb();
  const categories = query('SELECT * FROM categories ORDER BY sort_order');
  res.json({ code: 0, data: categories });
});

// 菜品列表
router.get('/', authMiddleware, async (req, res) => {
  await getDb();
  const { category_id } = req.query;
  let dishes;
  if (category_id) {
    dishes = query(`
      SELECT d.*, c.name as category_name, c.icon as category_icon
      FROM dishes d LEFT JOIN categories c ON d.category_id = c.id
      WHERE d.category_id = ? AND d.is_available = 1
      ORDER BY d.created_at DESC
    `, [category_id]);
  } else {
    dishes = query(`
      SELECT d.*, c.name as category_name, c.icon as category_icon
      FROM dishes d LEFT JOIN categories c ON d.category_id = c.id
      WHERE d.is_available = 1
      ORDER BY d.created_at DESC
    `);
  }
  res.json({ code: 0, data: dishes });
});

// 添加菜品
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  await getDb();
  const { name, category_id, description, price } = req.body;
  if (!name || !category_id) {
    return res.status(400).json({ code: 400, msg: '菜名和分类不能为空' });
  }
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;
  const id = insert(
    'INSERT INTO dishes (name, category_id, description, image_url, price) VALUES (?, ?, ?, ?, ?)',
    [name, category_id, description || '', image_url, price || 0]
  );
  const dish = queryOne(`
    SELECT d.*, c.name as category_name, c.icon as category_icon
    FROM dishes d LEFT JOIN categories c ON d.category_id = c.id WHERE d.id = ?
  `, [id]);
  res.json({ code: 0, data: dish, msg: '菜品已添加 🐱' });
});

// 编辑菜品
router.put('/:id', authMiddleware, upload.single('image'), async (req, res) => {
  await getDb();
  const { id } = req.params;
  const existing = queryOne('SELECT * FROM dishes WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ code: 404, msg: '菜品不存在' });

  const { name, category_id, description, price, is_available } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : existing.image_url;

  run(`
    UPDATE dishes SET name=?, category_id=?, description=?, image_url=?, price=?, is_available=? WHERE id=?
  `, [
    name || existing.name, category_id || existing.category_id,
    description !== undefined ? description : existing.description,
    image_url, price !== undefined ? price : existing.price,
    is_available !== undefined ? is_available : existing.is_available, id
  ]);

  const dish = queryOne(`
    SELECT d.*, c.name as category_name, c.icon as category_icon
    FROM dishes d LEFT JOIN categories c ON d.category_id = c.id WHERE d.id = ?
  `, [id]);
  res.json({ code: 0, data: dish, msg: '菜品已更新 ✨' });
});

// 删除菜品
router.delete('/:id', authMiddleware, async (req, res) => {
  await getDb();
  run('UPDATE dishes SET is_available = 0 WHERE id = ?', [req.params.id]);
  res.json({ code: 0, msg: '菜品已删除' });
});

module.exports = router;
