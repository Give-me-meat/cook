// 首页 - 小菜园 🐷🐱
const api = require('../../utils/api');

Page({
  data: {
    userInfo: null,
    role: '',
    activeOrder: null,
    recentOrders: [],
    greetings: {
      chef: ['大厨上线啦！👨‍🍳', '今天做什么好吃的呀 🐷', '笨笨猪，饿了吗~', '猫咪等不及啦 🐱'],
      customer: ['该点菜啦！🐱', '今天想宠幸哪道菜~', '小猪宝，来点菜吧 💕', '喵~ 看看今天吃什么']
    },
    greeting: ''
  },

  onShow() {
    const app = getApp();
    if (!app.globalData.token || !app.globalData.userInfo) {
      wx.redirectTo({ url: '/pages/login/login' });
      return;
    }
    const userInfo = app.globalData.userInfo;
    const list = this.data.greetings[userInfo.role] || this.data.greetings.customer;
    const greeting = list[Math.floor(Math.random() * list.length)];

    this.setData({ userInfo, role: userInfo.role, greeting });
    this.loadData();
  },

  loadData() {
    api.getOrders().then(res => {
      const activeOrders = (res.data || []).filter(o => o.status === 'pending' || o.status === 'cooking');
      const recentOrders = (res.data || []).slice(0, 3);
      this.setData({ activeOrder: activeOrders[0] || null, recentOrders });
    });
  },

  goOrder() { wx.switchTab({ url: '/pages/order/order' }); },
  goMenu() { wx.switchTab({ url: '/pages/menu/menu' }); },
  goOrders() { wx.switchTab({ url: '/pages/orders/orders' }); },

  updateStatus(e) {
    const { id, status } = e.currentTarget.dataset;
    const labels = { cooking: '开始做菜', done: '标记完成', cancelled: '取消订单' };
    wx.showModal({
      title: '确定吗？🐱',
      content: `${labels[status]}？`,
      confirmColor: '#7ECB76',
      success: (res) => {
        if (res.confirm) {
          api.updateOrderStatus(id, status).then(() => {
            wx.showToast({ title: '好啦 ✨', icon: 'none' });
            this.loadData();
          });
        }
      }
    });
  }
});
