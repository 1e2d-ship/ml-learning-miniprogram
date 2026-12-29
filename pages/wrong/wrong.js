const app = getApp();
const store = require('../../utils/store');
const ALL = [];
app.globalData.bank.chapters.forEach(c => c.questions.forEach(q => { q.ch = c.n; ALL.push(q); }));
const LETTERS = ['A', 'B', 'C', 'D'];
function answerText(q) {
  if (q.type === 'single') return LETTERS[q.answer] + '. ' + q.options[q.answer];
  if (q.type === 'judge') return q.answer ? '正确' : '错误';
  return (q.answer || []).join(' / ');
}
Page({
  data: { list: [] },
  onShow() { this.render(); },
  render() {
    const d = store.load();
    const list = Object.keys(d.wrong || {}).map(id => {
      const q = ALL.find(x => x.id === id);
      if (!q) return null;
      return { id, q: q.q, answer: answerText(q), kp: q.kp, n: d.wrong[id].n || 1 };
    }).filter(Boolean).sort((a, b) => b.n - a.n);
    this.setData({ list });
  },
  redo() {
    if (!this.data.list.length) return;
    wx.navigateTo({ url: '/pages/quiz/quiz?mode=wrong' });
  },
  remove(e) {
    const id = e.currentTarget.dataset.id;
    const d = store.load();
    delete d.wrong[id];
    store.save(d);
    this.render();
  },
  home() { wx.reLaunch({ url: '/pages/index/index' }); }
});
