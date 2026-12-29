const app = getApp();
const store = require('../../utils/store');

Page({
  data: {
    chapter: null, week: 13, stage: '', learned: false, pct: 0,
    hasPrev: false, hasNext: false, must: []
  },
  onLoad(q) {
    const ch = parseInt(q.ch || 1, 10);
    let part = app.globalData.parts.find(p => p.chapters.some(c => c.n === ch));
    if (!part) part = app.globalData.parts[0];
    const idx = part.chapters.findIndex(c => c.n === ch);
    const chapter = part.chapters[idx];
    const d = store.load();
    this.ch = ch;
    this.week = part.week;
    this.idx = idx;
    this.part = part;
    this.setData({
      chapter, week: part.week, stage: part.stage || '学习阶段',
      learned: !!d.learned[ch],
      hasPrev: idx > 0,
      hasNext: idx < part.chapters.length - 1,
      must: chapter.must || []
    });
    wx.setNavigationBarTitle({ title: '模块 ' + ch + ' · ' + chapter.title });
  },
  onShow() {
    const d = store.load();
    this.setData({ learned: !!d.learned[this.ch] });
  },
  onPageScroll(e) {
    const h = this.data.chapter ? 2400 : 2000;
    const pct = Math.min(100, Math.round(e.scrollTop / h * 100));
    if (pct !== this.data.pct) this.setData({ pct });
  },
  mark() {
    const d = store.load();
    if (!d.learned[this.ch]) {
      d.learned[this.ch] = Date.now();
      store.save(d);
    }
    this.setData({ learned: true });
    wx.showToast({ title: '已记录，去做题巩固', icon: 'none' });
  },
  practice() {
    wx.navigateTo({ url: '/pages/quiz/quiz?mode=chapter&ch=' + this.ch });
  },
  prev() {
    if (!this.data.hasPrev) return;
    const c = this.part.chapters[this.idx - 1];
    wx.redirectTo({ url: '/pages/chapter/chapter?ch=' + c.n + '&week=' + this.week });
  },
  next() {
    if (!this.data.hasNext) return;
    const c = this.part.chapters[this.idx + 1];
    wx.redirectTo({ url: '/pages/chapter/chapter?ch=' + c.n + '&week=' + this.week });
  },
  backLearn() { wx.navigateBack(); },
  onShareAppMessage() {
    return {
      title: '第 ' + this.ch + ' 章 · ' + (this.data.chapter ? this.data.chapter.title : '机器学习'),
      path: '/pages/chapter/chapter?ch=' + this.ch
    };
  }
});
