// 笨笨猪小菜园 🐷🐱
App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://172.18.48.193:3000'
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    }
  },

  checkLogin() {
    if (!this.globalData.token) {
      wx.navigateTo({ url: '/pages/login/login' });
      return false;
    }
    return true;
  },

  isChef() {
    return this.globalData.userInfo?.role === 'chef';
  },

  isCustomer() {
    return this.globalData.userInfo?.role === 'customer';
  }
});
