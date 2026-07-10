const api = require('../../utils/api');

Page({
  data: {
    showNicknameInput: false,
    nickname: ''
  },

  onLoad() {
    // 已登录则直接跳转首页
    const app = getApp();
    if (app.globalData.token) {
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  // 男朋友登录（笨笨猪）
  loginAsChef() {
    this.setData({ showNicknameInput: true, role: 'chef', roleName: '笨笨猪 🐷' });
  },

  // 女朋友登录（小猪宝）
  loginAsGirlfriend() {
    this.setData({ showNicknameInput: true, role: 'customer', roleName: '小猪宝 🐱' });
  },

  // 输入昵称
  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  // 确认登录
  confirmLogin() {
    const nickname = this.data.nickname || this.data.roleName;
    console.log('confirmLogin clicked, role:', this.data.role, 'nickname:', nickname);
    this.doLogin(this.data.role, nickname);
  },

  // 执行登录
  doLogin(role, nickname) {
    // 兼容 bindtap 直接调用（参数为事件对象）
    if (typeof role === 'object') {
      role = this.data.role;
      nickname = this.data.nickname || this.data.roleName;
    }
    const username = role === 'chef' ? 'chef' : 'girlfriend';
    console.log('doLogin:', { username, role, nickname });

    wx.showLoading({ title: '喵~ 正在登录...', mask: true });

    api.login({ username, role }).then(res => {
      wx.hideLoading();
      const app = getApp();
      app.globalData.token = res.data.token;
      app.globalData.userInfo = res.data.user;
      wx.setStorageSync('token', res.data.token);
      wx.setStorageSync('userInfo', res.data.user);

      console.log('Login success, switching to index');
      wx.showToast({ title: `欢迎回来 ${res.data.user.nickname} 🐱`, icon: 'none', duration: 1000 });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' });
      }, 1000);
    }).catch(err => {
      wx.hideLoading();
      console.error('Login failed:', err);
      wx.showToast({ title: '登录失败，请确认后端已启动~', icon: 'none', duration: 2000 });
    });
  }
});
