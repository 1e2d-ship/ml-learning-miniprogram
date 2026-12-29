const app = getApp();
const store = require('../../utils/store');

function p2(n) { return n < 10 ? '0' + n : '' + n; }
function dateText(ts) {
  const d = new Date(ts);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
}
Page({
  data: { report: '', list: [], learnedText: '' },
  onShow() { this.render(); },
  render() {
    const d = store.load();
    const learned = Object.keys(d.learned || {}).map(Number).sort((a, b) => a - b);
    const total = app.globalData.bank.chapters.length;
    const acc = d.stats.answered ? Math.round(d.stats.correct / d.stats.answered * 100) : 0;
    const wrong = Object.keys(d.wrong || {}).length;
    const last = (d.history || [])[0];
    const report = '【机器学习学习报告】\n已学章节：' + learned.length + '/' + total +
      (learned.length ? '（第 ' + learned.join('、') + ' 章）' : '') +
      '\n累计答题：' + d.stats.answered + '　正确率：' + acc + '%' +
      '\n错题本：' + wrong + ' 道' +
      '\n' + (last ? '最近一次：' + last.right + '/' + last.total + '（' + Math.round(last.right / last.total * 100) + '%）' : '最近一次：暂无') +
      '\n日期：' + store.today();
    const list = (d.history || []).slice(0, 20).map(x => ({
      date: dateText(x.date), name: x.mode === 'exam' ? '模拟卷' : x.mode === 'week' ? (x.label || '阶段练习') : x.mode === 'chapter' ? (x.label || '分章') : x.mode === 'wrong' ? '错题重做' : '随机快练',
      right: x.right, total: x.total, pct: Math.round(x.right / x.total * 100), time: store.fmt(x.sec)
    }));
    this.setData({ report, list, learnedText: learned.length ? '已学：第 ' + learned.join('、') + ' 章' : '还没有标记学完的章节' });
  },
  showReport() {
    wx.showModal({
      title: '学习报告',
      content: this.data.report,
      showCancel: false,
      confirmText: '知道了'
    });
  },
  reset() {
    wx.showModal({
      title: '清空记录', content: '会清空学习进度、错题和统计，确定吗？', confirmColor: '#e5484d',
      success: res => {
        if (!res.confirm) return;
        store.save({ stats: { answered: 0, correct: 0, days: {} }, wrong: {}, history: [], learned: {} });
        this.render();
        wx.showToast({ title: '已清空', icon: 'none' });
      }
    });
  },
  home() { wx.reLaunch({ url: '/pages/index/index' }); },
  about() { wx.navigateTo({ url: '/pages/about/about' }); }
});
