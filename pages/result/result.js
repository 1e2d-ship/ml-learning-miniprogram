const app = getApp();
const store = require('../../utils/store');

Page({
  data: { r: null, time: '00:00', title: '' },
  onLoad() {
    const r = app.globalData.lastResult;
    if (!r) { wx.navigateBack(); return; }
    let title = '再来一轮，稳一点！';
    if (r.pct >= 90) title = '太强了，这就是掌握。';
    else if (r.pct >= 75) title = '很稳，再补几个漏洞。';
    else if (r.pct >= 60) title = '及格线之上，错题要回炉。';
    this.setData({ r, time: store.fmt(r.sec), title });
  },
  again() {
    const r = this.data.r;
    if (!r) return;
    const q = 'mode=' + r.mode + '&week=' + (r.week || 13) + '&ch=' + (r.ch || 0);
    wx.redirectTo({ url: '/pages/quiz/quiz?' + q });
  },
  wrongOnly() { wx.redirectTo({ url: '/pages/wrong/wrong' }); },
  home() { wx.reLaunch({ url: '/pages/index/index' }); },
  onShareAppMessage() {
    const r = this.data.r;
    return {
      title: r ? '我在 ML学习助手 做了 ' + r.pct + ' 分，来挑战' : 'ML学习助手',
      path: '/pages/index/index'
    };
  }
});
