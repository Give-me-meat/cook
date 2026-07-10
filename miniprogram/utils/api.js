// API 请求封装
const app = getApp();

function request(path, options = {}) {
  const { method = 'GET', data, needAuth = true } = options;
  const baseUrl = app.globalData.baseUrl;

  return new Promise((resolve, reject) => {
    const header = { 'Content-Type': 'application/json' };
    if (needAuth && app.globalData.token) {
      header['Authorization'] = `Bearer ${app.globalData.token}`;
    }

    wx.request({
      url: `${baseUrl}${path}`,
      method,
      data,
      header,
      success(res) {
        if (res.statusCode === 200 && res.data.code === 0) {
          resolve(res.data);
        } else if (res.statusCode === 401) {
          // Token 过期，清除登录态
          app.globalData.token = null;
          app.globalData.userInfo = null;
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          wx.showToast({ title: '登录已过期~', icon: 'none' });
          reject(res.data);
        } else {
          wx.showToast({ title: res.data?.msg || '出错啦', icon: 'none' });
          reject(res.data);
        }
      },
      fail(err) {
        wx.showToast({ title: '网络开小差了~ 🐱', icon: 'none' });
        reject(err);
      }
    });
  });
}

// ===== 认证 =====
function login(data) { return request('/api/auth/dev-login', { method: 'POST', data, needAuth: false }); }
function wxLogin(data) { return request('/api/auth/login', { method: 'POST', data, needAuth: false }); }

// ===== 菜品 =====
function getCategories() { return request('/api/dishes/categories'); }
function getDishes(categoryId) {
  const query = categoryId ? `?category_id=${categoryId}` : '';
  return request(`/api/dishes${query}`);
}
function addDish(data) { return request('/api/dishes', { method: 'POST', data }); }
function updateDish(id, data) { return request(`/api/dishes/${id}`, { method: 'PUT', data }); }
function deleteDish(id) { return request(`/api/dishes/${id}`, { method: 'DELETE' }); }

// ===== 订单 =====
function createOrder(data) { return request('/api/orders', { method: 'POST', data }); }
function getOrders(status) {
  const query = status ? `?status=${status}` : '';
  return request(`/api/orders${query}`);
}
function getOrderDetail(id) { return request(`/api/orders/${id}`); }
function updateOrderStatus(id, status) {
  return request(`/api/orders/${id}/status`, { method: 'PUT', data: { status } });
}

module.exports = {
  login, wxLogin, getCategories, getDishes,
  addDish, updateDish, deleteDish,
  createOrder, getOrders, getOrderDetail, updateOrderStatus
};
