// 菜单管理页 - 男朋友侧 🐷
const api = require('../../utils/api');

Page({
  data: {
    categories: [],
    dishes: [],
    activeCategoryId: null,
    activeCategoryName: '全部',
    isChef: false
  },

  onShow() {
    const app = getApp();
    if (!app.checkLogin()) return;
    this.setData({ isChef: app.isChef() });
    this.loadCategories();
  },

  loadCategories() {
    api.getCategories().then(res => {
      const categories = [{ id: null, name: '全部', icon: '🍽️' }, ...(res.data || [])];
      this.setData({ categories });
      this.switchCategory(null);
    });
  },

  switchCategory(e) {
    const id = e?.currentTarget?.dataset?.id ?? null;
    const cat = this.data.categories.find(c => c.id === id);
    this.setData({ activeCategoryId: id, activeCategoryName: cat?.name || '全部' });

    api.getDishes(id).then(res => {
      this.setData({ dishes: res.data || [] });
    });
  },

  // 添加菜品
  addDish() {
    const categories = this.data.categories.filter(c => c.id !== null);
    if (categories.length === 0) return;

    const catNames = categories.map(c => c.name);
    wx.showActionSheet({
      itemList: catNames,
      success: (res) => {
        this.showAddForm(categories[res.tapIndex]);
      }
    });
  },

  showAddForm(selectedCat) {
    wx.showModal({
      title: '添加菜品 🐷',
      editable: true,
      placeholderText: '输入菜名，如"红烧排骨"',
      confirmText: '下一步',
      confirmColor: '#7ECB76',
      success: (res) => {
        if (res.confirm && res.content) {
          this.showDetailForm(res.content, selectedCat);
        }
      }
    });
  },

  showDetailForm(name, selectedCat) {
    wx.showModal({
      title: `添加: ${name}`,
      editable: true,
      placeholderText: '描述（可选）：如"多放辣椒"',
      confirmText: '确认添加',
      confirmColor: '#7ECB76',
      success: (res) => {
        const desc = res.confirm ? (res.content || '') : null;
        if (res.confirm) {
          wx.showLoading({ title: '添加中...' });
          api.addDish({
            name,
            category_id: selectedCat.id,
            description: desc || '',
            price: 0
          }).then(() => {
            wx.hideLoading();
            wx.showToast({ title: '添加成功 🐱✨', icon: 'none' });
            this.switchCategory(null); // 刷新
            // 如果当前在某个分类，切换到该分类显示
            if (this.data.activeCategoryId) {
              this.setData({ activeCategoryId: selectedCat.id });
            }
          }).catch(() => wx.hideLoading());
        }
      }
    });
  },

  // 长按编辑或删除
  onDishLongPress(e) {
    if (!this.data.isChef) return;
    const { id, name } = e.currentTarget.dataset;
    wx.showActionSheet({
      itemList: ['编辑菜名', '删除菜品'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.editDishName(id, name);
        } else {
          this.confirmDelete(id, name);
        }
      }
    });
  },

  editDishName(id, oldName) {
    wx.showModal({
      title: '修改菜名',
      editable: true,
      placeholderText: oldName,
      confirmColor: '#7ECB76',
      success: (res) => {
        if (res.confirm && res.content) {
          api.updateDish(id, { name: res.content }).then(() => {
            wx.showToast({ title: '已更新 ✨', icon: 'none' });
            this.switchCategory(this.data.activeCategoryId ? { currentTarget: { dataset: { id: this.data.activeCategoryId } } } : null);
          });
        }
      }
    });
  },

  confirmDelete(id, name) {
    wx.showModal({
      title: '确定删除吗？😿',
      content: `要把「${name}」从小菜园移除吗~`,
      confirmText: '删除',
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          api.deleteDish(id).then(() => {
            wx.showToast({ title: '已删除 🐾', icon: 'none' });
            // 刷新当前列表
            this.setData({
              dishes: this.data.dishes.filter(d => d.id !== id)
            });
          });
        }
      }
    });
  }
});
