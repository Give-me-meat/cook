const fs = require('fs');
const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb } = require('./db');

const authRoutes = require('./routes/auth');
const dishesRoutes = require('./routes/dishes');
const ordersRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3000;

// Railway 挂载卷路径
const DATA_DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH || __dirname;
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

app.use('/api/auth', authRoutes);
app.use('/api/dishes', dishesRoutes);
app.use('/api/orders', ordersRoutes);

app.get('/api/health', async (req, res) => {
  await getDb();
  res.json({ status: 'ok', name: '笨笨猪小菜园 🐷🐱', time: new Date().toISOString() });
});

// 启动时初始化数据库
getDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🐷🐱 笨笨猪小菜园 API 已启动: http://localhost:${PORT}`);
  });
});
