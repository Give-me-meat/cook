// 点菜页 - 女朋友侧 🐱
const api = require('../../utils/api');

Page({
  data: {
    categories: [],
    dishes: [],
    activeCategoryId: null,
    cart: [],           // [{dish_id, dish_name, icon, quantity}]
    cartMap: {},        // {dish_id: quantity}  预计算，模板里直接用
    cartTotal: 0,       // 总数量
    note: '',           // 订单备注
    showNoteInput: false
  },

  onShow() {
    const app = getApp();
    if (!app.checkLogin()) return;
    this.loadCategories();
  },

  loadCategories() {
    api.getCategories().then(res => {
      const categories = [{ id: null, name: '全部', icon: '🍽️' }, ...(res.data || [])];
      this.setData({ categories });
      this.switchCategory({ currentTarget: { dataset: { id: null } } });
    });
  },

  switchCategory(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ activeCategoryId: id });
    api.getDishes(id).then(res => {
      this.setData({ dishes: res.data || [] });
    });
  },

  // 加入菜篮
  addToCart(e) {
    const { id, name } = e.currentTarget.dataset;
    const dish = this.data.dishes.find(d => d.id === id);
    const cart = [...this.data.cart];
    const existing = cart.find(item => item.dish_id === id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        dish_id: id,
        dish_name: name,
        icon: dish?.category_icon || '🍽️',
        quantity: 1
      });
    }

    this.updateCart(cart);
    wx.showToast({ title: `已加入菜篮 🐱 +1`, icon: 'none', duration: 800 });
  },

  // 减少数量
  removeFromCart(e) {
    const { id } = e.currentTarget.dataset;
    let cart = [...this.data.cart];
    const existing = cart.find(item => item.dish_id === id);
    if (!existing) return;

    if (existing.quantity > 1) {
      existing.quantity -= 1;
    } else {
      cart = cart.filter(item => item.dish_id !== id);
    }

    this.updateCart(cart);
  },

  // 更新菜篮数据 + 预计算 cartMap
  updateCart(cart) {
    const cartMap = {};
    cart.forEach(item => { cartMap[item.dish_id] = item.quantity; });
    this.setData({ cart, cartMap, cartTotal: cart.reduce((s, i) => s + i.quantity, 0) });
  },

  // 清空菜篮
  clearCart() {
    if (this.data.cart.length === 0) return;
    wx.showModal({
      title: '清空菜篮？😿',
      content: '确定要把菜篮里的菜都倒掉吗~',
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          this.setData({ cart: [], cartMap: {}, cartTotal: 0 });
        }
      }
    });
  },

  // 备注输入
  toggleNote() {
    this.setData({ showNoteInput: !this.data.showNoteInput });
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value });
  },

  // 提交订单
  submitOrder() {
    if (this.data.cart.length === 0) {
      wx.showToast({ title: '菜篮空空~ 先选几道菜吧 🐱', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认下单？🐱',
      content: `共${this.data.cartTotal}道菜，确定交给笨笨猪啦？`,
      confirmText: '下单！',
      confirmColor: '#7ECB76',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '下单中...' });
          const items = this.data.cart.map(item => ({
            dish_id: item.dish_id,
            quantity: item.quantity
          }));

          api.createOrder({ items, note: this.data.note }).then(res => {
            wx.hideLoading();
            wx.showToast({ title: '下单成功！🐷✨', icon: 'none' });
            this.setData({ cart: [], cartMap: {}, cartTotal: 0, note: '', showNoteInput: false });
            // 跳转到订单页
            setTimeout(() => {
              wx.switchTab({ url: '/pages/orders/orders' });
            }, 1200);
          }).catch(() => wx.hideLoading());
        }
      }
    });
  }
});
