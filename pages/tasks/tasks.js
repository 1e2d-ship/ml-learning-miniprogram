const app = getApp();
Page({
  data: { list: [], chapters: [], filter: 0, open: {} },
  onLoad() {
    const tasks = app.globalData.bank.tasks || [];
    const chapters = Array.from(new Set(tasks.map(t => t.bookCh))).sort((a, b) => a - b);
    this.setData({ list: tasks, chapters });
  },
  setFilter(e) {
    const f = parseInt(e.currentTarget.dataset.ch, 10);
    const tasks = app.globalData.bank.tasks || [];
    this.setData({ filter: f, list: f ? tasks.filter(t => t.bookCh === f) : tasks, open: {} });
  },
  toggle(e) {
    const id = e.currentTarget.dataset.id;
    const open = Object.assign({}, this.data.open);
    open[id] = !open[id];
    this.setData({ open });
  },
  home() { wx.reLaunch({ url: '/pages/index/index' }); }
});
