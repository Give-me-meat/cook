# 🐷🐱 笨笨猪小菜园

> 一款私人的微信点菜小程序 — 女朋友给男朋友点菜，可爱温馨的猪猪+猫咪小菜园主题

---

## 技术栈

| 层 | 选型 |
|---|---|
| 前端 | 微信小程序原生（WXML/WXSS/JS） |
| 后端 | Node.js + Express + sql.js（纯 JS 版 SQLite） |
| 部署 | Railway / 本地开发 |
| 图片 | 后端本地存储 uploads/ |

## 项目结构

```
cook/
├── miniprogram/           # 小程序前端
│   ├── app.js / .json / .wxss
│   ├── pages/
│   │   ├── index/         # 首页 - 萌宠主题 + 今日菜单
│   │   ├── menu/          # 菜单管理（男朋友侧）
│   │   ├── order/         # 点菜下单（女朋友侧）
│   │   └── orders/        # 订单列表 + 状态追踪
│   ├── components/        # dish-card / cart-bar / status-badge
│   └── utils/             # api.js / auth.js
├── server/                # 后端 API
│   ├── index.js           # Express 入口
│   ├── db.js              # SQLite (sql.js)
│   ├── routes/            # auth / dishes / orders
│   ├── middleware/        # JWT 鉴权
│   └── uploads/           # 菜品图片
└── README.md
```

## 订单状态流

```
已下单(pending) → 备菜中(cooking) → 已完成(done)
                      ↘ 已取消(cancelled)
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/dev-login | 开发模式登录 |
| POST | /api/auth/login | 微信登录 |
| GET | /api/dishes | 菜品列表 |
| GET | /api/dishes/categories | 分类列表 |
| POST | /api/dishes | 添加菜品 |
| PUT | /api/dishes/:id | 编辑菜品 |
| DELETE | /api/dishes/:id | 删除菜品 |
| POST | /api/orders | 创建订单 |
| GET | /api/orders | 订单列表 |
| GET | /api/orders/:id | 订单详情 |
| PUT | /api/orders/:id/status | 更新状态 |

## 本地开发

```bash
cd server
npm install
npm run dev        # 启动后端 http://localhost:3000
```

小程序用微信开发者工具打开 `miniprogram/` 目录，AppID 使用测试号即可。

## UI 风格

- 主题色：嫩绿 `#7ECB76` + 奶油黄 `#FFE7A0` + 珊瑚粉 `#FFB5C2`
- 猪猪 🐷 + 猫咪 🐱 IP 混搭
- 圆角卡片 + 柔和阴影 + 可爱 emoji 点缀
- 温馨手绘风格（虚线边框、波浪分隔线）
