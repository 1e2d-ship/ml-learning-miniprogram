const app = getApp();
const store = require('../../utils/store');

Page({
  data: { part: null, done: 0, total: 0, pct: 0 },
  onLoad(q) {
    this.week = parseInt(q.week || 13, 10);
    this.render();
  },
  onShow() { this.render(); },
  render() {
    const d = store.load();
    const src = app.globalData.parts.find(p => p.week === this.week) || app.globalData.parts[0];
    const part = Object.assign({}, src, {
      chapters: src.chapters.map(c => Object.assign({}, c, { done: !!d.learned[c.n] }))
    });
    const done = part.chapters.filter(c => c.done).length;
    this.setData({ part, done, total: part.chapters.length, pct: Math.round(done / part.chapters.length * 100) });
    wx.setNavigationBarTitle({ title: part.stage + ' · ' + part.title });
  },
  openChapter(e) {
    wx.navigateTo({ url: '/pages/chapter/chapter?ch=' + e.currentTarget.dataset.ch + '&week=' + this.week });
  },
  startWeek() {
    wx.navigateTo({ url: '/pages/quiz/quiz?mode=week&week=' + this.week });
  },
  backHome() { wx.navigateBack(); }
});
