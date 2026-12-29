const KEY = 'mlquiz_v1';

function load() {
  const d = wx.getStorageSync(KEY) || {};
  return {
    stats: d.stats || { answered: 0, correct: 0, days: {} },
    wrong: d.wrong || {},
    history: d.history || [],
    learned: d.learned || {}
  };
}

function save(data) {
  wx.setStorageSync(KEY, data);
}

function today() {
  const d = new Date();
  const p = n => (n < 10 ? '0' + n : '' + n);
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function fmt(sec) {
  sec = Math.max(0, Math.floor(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
}

module.exports = { load, save, today, fmt, KEY };
