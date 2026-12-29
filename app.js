const bank = require('./data/bank.js');
const parts = require('./data/learn.js');

App({
  globalData: {
    bank,
    parts,
    lastResult: null
  },
  onLaunch() {
    // 兼容老数据：确保 learned 字段存在
    const KEY = 'mlquiz_v1';
    const d = wx.getStorageSync(KEY) || {};
    if (!d.learned) d.learned = {};
    if (!d.wrong) d.wrong = {};
    if (!d.history) d.history = [];
    if (!d.stats) d.stats = { answered: 0, correct: 0, days: {} };
    wx.setStorageSync(KEY, d);

    // 新版本提示
    if (wx.getUpdateManager) {
      const um = wx.getUpdateManager();
      um.onUpdateReady(() => {
        wx.showModal({
          title: '发现新版本',
          content: '新版本已准备好，是否重启更新？',
          confirmText: '立即重启',
          success: res => { if (res.confirm) um.applyUpdate(); }
        });
      });
    }
  }
});
