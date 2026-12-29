const app = getApp();
const store = require('../../utils/store');

Page({
  data: {
    parts: [], cp: null, learned: 0, total: 0,
    answered: 0, acc: 0, wrong: 0, allDone: false
  },
  onShow() {
    this.refresh();
  },
  refresh() {
    const d = store.load();
    const parts = app.globalData.parts.map(p => {
      const done = p.chapters.filter(c => d.learned[c.n]).length;
      const bookList = Array.from(new Set(p.chapters.map(c => c.bookCh))).join('、');
      return Object.assign({}, p, { done, bookList, pct: Math.round(done / p.chapters.length * 100) });
    });
    const cp = parts.find(p => p.done < p.chapters.length) || parts[parts.length - 1];
    const total = app.globalData.bank.chapters.length;
    const learned = Object.keys(d.learned || {}).length;
    this.setData({
      parts, cp, learned, total,
      answered: d.stats.answered || 0,
      acc: d.stats.answered ? Math.round(d.stats.correct / d.stats.answered * 100) : 0,
      wrong: Object.keys(d.wrong || {}).length,
      allDone: learned >= total
    });
  },
  openPart(e) {
    wx.navigateTo({ url: '/pages/learn/learn?week=' + e.currentTarget.dataset.week });
  },
  continueLearn() {
    if (this.data.allDone) {
      wx.navigateTo({ url: '/pages/quiz/quiz?mode=exam' });
    } else {
      wx.navigateTo({ url: '/pages/learn/learn?week=' + this.data.cp.week });
    }
  },
  startWeek() {
    wx.navigateTo({ url: '/pages/quiz/quiz?mode=week&week=' + this.data.cp.week });
  },
  openChapter(e) {
    wx.navigateTo({ url: '/pages/chapter/chapter?ch=' + e.currentTarget.dataset.ch });
  },
  startQuick() { wx.navigateTo({ url: '/pages/quiz/quiz?mode=quick' }); },
  startExam() { wx.navigateTo({ url: '/pages/quiz/quiz?mode=exam' }); },
  openWrong() { wx.navigateTo({ url: '/pages/wrong/wrong' }); },
  openHistory() { wx.navigateTo({ url: '/pages/history/history' }); },
  openTasks() { wx.navigateTo({ url: '/pages/tasks/tasks' }); },
  onShareAppMessage() {
    return { title: 'ML学习助手 · 机器学习学习 + 974题', path: '/pages/index/index' };
  },
  onShareTimeline() {
    return { title: 'ML学习助手 · 机器学习学习 + 974题' };
  }
});
