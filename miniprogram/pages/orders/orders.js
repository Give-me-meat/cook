// 订单列表页 - 订单状态追踪 📋
const api = require('../../utils/api');

Page({
  data: {
    orders: [],
    statusTab: 'all',    // all / pending / cooking / done
    statusLabels: {
      pending: '⏳ 等待接单',
      cooking: '🔥 烹饪中',
      done: '✅ 已完成',
      cancelled: '❌ 已取消'
    },
    role: ''
  },

  onShow() {
    const app = getApp();
    if (!app.checkLogin()) return;
    this.setData({ role: app.globalData.userInfo?.role });
    this.loadOrders();
  },

  loadOrders() {
    const status = this.data.statusTab === 'all' ? null : this.data.statusTab;
    api.getOrders(status).then(res => {
      this.setData({ orders: res.data || [] });
    });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ statusTab: tab }, () => this.loadOrders());
  },

  // 更新订单状态
  changeStatus(e) {
    const { id, status } = e.currentTarget.dataset;
    const labels = {
      cooking: '接单开始做菜',
      done: '标记为已完成',
      cancelled: '取消这个订单'
    };
    wx.showModal({
      title: '确定吗？🐱',
      content: labels[status] || `更改为${status}`,
      confirmColor: status === 'cancelled' ? '#FF6B6B' : '#7ECB76',
      success: (res) => {
        if (res.confirm) {
          api.updateOrderStatus(id, status).then(() => {
            wx.showToast({ title: '已更新 ✨', icon: 'none' });
            this.loadOrders();
          });
        }
      }
    });
  },

  // 查看订单详情
  viewOrderDetail(e) {
    const order = e.currentTarget.dataset.order;
    const statusText = this.data.statusLabels[order.status] || order.status;
    const itemsText = order.items.map(i => `${i.dish_name} x${i.quantity}`).join('\n');

    wx.showModal({
      title: `订单 #${order.id}`,
      content: `状态：${statusText}\n菜品：\n${itemsText}\n${order.note ? '备注：' + order.note : ''}\n时间：${order.created_at}`,
      showCancel: false,
      confirmText: '知道了',
      confirmColor: '#7ECB76'
    });
  }
});
