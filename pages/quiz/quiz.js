const app = getApp();
const store = require('../../utils/store');

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const TYPE = { single: '单选', multi: '多选', fill: '填空', judge: '判断' };
const ALL = [];
app.globalData.bank.chapters.forEach(c => c.questions.forEach(q => {
  q.ch = c.n; q.chTitle = c.title; ALL.push(q);
}));

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = r[i]; r[i] = r[j]; r[j] = t;
  }
  return r;
}
function drawExam(n) {
  const core = app.globalData.bank.chapters.filter(c => !c.optional);
  const per = Math.max(1, Math.floor(n * 0.06));
  let picked = [];
  core.forEach(c => { picked = picked.concat(shuffle(c.questions).slice(0, per)); });
  const ids = new Set(picked.map(q => q.id));
  const rest = shuffle(ALL.filter(q => !q.optional && q.ch <= 12 && !ids.has(q.id)));
  picked = picked.concat(rest.slice(0, n - picked.length));
  return shuffle(picked).slice(0, n);
}
function drawPractice(pool, n) {
  const by = t => shuffle(pool.filter(q => q.type === t));
  const s = by('single'), m = by('multi'), f = by('fill'), j = by('judge');
  const ns = Math.min(s.length, Math.round(n * 0.55));
  const nm = Math.min(m.length, Math.round(n * 0.1));
  const nf = Math.min(f.length, Math.round(n * 0.2));
  const nj = Math.min(j.length, n - ns - nm - nf);
  let out = s.slice(0, ns).concat(m.slice(0, nm), f.slice(0, nf), j.slice(0, nj));
  if (out.length < n) {
    out = out.concat(shuffle(pool.filter(q => out.indexOf(q) < 0)).slice(0, n - out.length));
  }
  return shuffle(out).slice(0, n);
}
function norm(s) {
  return String(s == null ? '' : s).trim().toLowerCase()
    .replace(/[\s\u3000]/g, '')
    .replace(/[，。；：、,.;:!?！？（）()\[\]【】"'“”‘’\-_—–－]/g, '');
}
function correctText(q) {
  if (q.type === 'single') return LETTERS[q.answer] + '. ' + q.options[q.answer];
  if (q.type === 'multi') return (q.answer || []).map(i => LETTERS[i] + '. ' + q.options[i]).join('；');
  if (q.type === 'judge') return q.answer ? '正确' : '错误';
  return (q.answer || []).join(' / ');
}
function rightMapFor(q) {
  const map = {};
  if (q.type === 'single') map[q.answer] = true;
  else if (q.type === 'judge') map[q.answer ? 0 : 1] = true;
  else if (q.type === 'multi') (q.answer || []).forEach(i => { map[i] = true; });
  return map;
}

Page({
  data: {
    list: [], idx: 0, q: null, typeLabel: '', diff: '', selected: [], selMap: {},
    locked: false, ok: false, showNext: false, feedback: null, progress: 0,
    timerText: '00:00', fillValue: '', modeLabel: '', letters: LETTERS, rightMap: {}
  },
  onLoad(options) {
    const mode = options.mode || 'week';
    const week = parseInt(options.week || 13, 10);
    const ch = parseInt(options.ch || 0, 10);
    let list = [], label = '';
    if (mode === 'week') {
      const p = app.globalData.parts.find(x => x.week === week) || app.globalData.parts[0];
      const pool = [];
      p.chapters.forEach(c => {
        const cc = app.globalData.bank.chapters.find(x => x.n === c.n);
        if (cc) pool.push.apply(pool, cc.questions);
      });
      list = drawPractice(pool, 20);
      label = '阶段练习';
    } else if (mode === 'chapter') {
      const c = app.globalData.bank.chapters.find(x => x.n === ch) || app.globalData.bank.chapters[0];
      list = drawPractice(c.questions, 15);
      label = c.title;
    } else if (mode === 'exam') {
      list = drawExam(100);
      label = '100 题模拟卷';
    } else if (mode === 'hard') {
      list = drawPractice(ALL.filter(q => (q.difficulty || 1) >= 2), 30);
      label = '重难题训练';
    } else if (mode === 'quick') {
      list = shuffle(ALL).slice(0, 30);
      label = '随机快练';
    } else if (mode === 'wrong') {
      const d = store.load();
      const ids = Object.keys(d.wrong || {});
      list = ids.map(id => ALL.find(q => q.id === id)).filter(Boolean);
      label = '错题重做';
      if (!list.length) {
        wx.showModal({ title: '没有错题', content: '先去刷几题，错题会自动收进来。', showCancel: false, success: () => wx.navigateBack() });
        return;
      }
    }
    if (!list.length) { wx.navigateBack(); return; }
    this.mode = mode; this.week = week; this.ch = ch; this.label = label;
    this.t0 = Date.now();
    this.answers = [];
    this.setData({ list, modeLabel: label, idx: 0 });
    this.showQuestion(0);
    this.timer = setInterval(() => {
      this.setData({ timerText: store.fmt((Date.now() - this.t0) / 1000) });
    }, 1000);
  },
  onUnload() {
    if (this.timer) clearInterval(this.timer);
    if (this.autoTimer) clearTimeout(this.autoTimer);
  },
  showQuestion(i) {
    const q = this.data.list[i];
    this.setData({
      idx: i, q, selected: [], selMap: {}, locked: false, ok: false, showNext: false,
      feedback: null, fillValue: '',
      typeLabel: TYPE[q.type] || '单选',
      diff: '★'.repeat(q.difficulty || 1),
      rightMap: rightMapFor(q),
      progress: Math.round(i / this.data.list.length * 100)
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  choose(e) {
    if (this.data.locked) return;
    const i = parseInt(e.currentTarget.dataset.i, 10);
    const q = this.data.q;
    if (q.type === 'multi') {
      const sel = this.data.selected.slice();
      const at = sel.indexOf(i);
      if (at >= 0) sel.splice(at, 1); else sel.push(i);
      const map = {};
      sel.forEach(x => { map[x] = true; });
      this.setData({ selected: sel, selMap: map });
    } else {
      const map = {}; map[i] = true;
      this.setData({ selected: [i], selMap: map });
    }
  },
  onFill(e) { this.setData({ fillValue: e.detail.value }); },
  submit() {
    if (this.data.locked) return;
    const q = this.data.q;
    let v;
    if (q.type === 'fill') {
      v = this.data.fillValue;
      if (!norm(v)) { wx.showToast({ title: '先写点什么', icon: 'none' }); return; }
    } else {
      if (!this.data.selected.length) { wx.showToast({ title: '请先选择答案', icon: 'none' }); return; }
      v = this.data.selected.slice().sort((a, b) => a - b);
    }
    let ok = false;
    if (q.type === 'single') ok = v[0] === q.answer;
    else if (q.type === 'judge') ok = (v[0] === 0) === q.answer;
    else if (q.type === 'multi') ok = v.join(',') === (q.answer || []).slice().sort((a, b) => a - b).join(',');
    else ok = (q.answer || []).some(a => norm(a) === norm(v));

    const d = store.load();
    d.stats.answered++;
    if (ok) d.stats.correct++;
    const tk = store.today();
    d.stats.days[tk] = (d.stats.days[tk] || 0) + 1;
    if (!ok) {
      const w = d.wrong[q.id] || { n: 0, last: 0 };
      w.n++; w.last = Date.now(); d.wrong[q.id] = w;
    } else if (d.wrong[q.id]) {
      delete d.wrong[q.id];
    }
    store.save(d);

    this.answers.push({ qid: q.id, ok });
    this.setData({
      locked: true, ok, selected: v,
      feedback: {
        answer: correctText(q), kp: q.kp, explain: q.explain
      },
      showNext: !ok,
      progress: Math.round((this.data.idx + 1) / this.data.list.length * 100)
    });
    if (ok) {
      this.autoTimer = setTimeout(() => this.next(), 1000);
    } else {
      wx.pageScrollTo({ scrollTop: 300, duration: 200 });
    }
  },
  next() {
    if (this.autoTimer) { clearTimeout(this.autoTimer); this.autoTimer = null; }
    const i = this.data.idx + 1;
    if (i >= this.data.list.length) { this.finish(); return; }
    this.showQuestion(i);
  },
  finish() {
    if (this.timer) clearInterval(this.timer);
    const total = this.data.list.length;
    const right = this.answers.filter(a => a.ok).length;
    const wrongItems = [];
    for (let i = 0; i < total; i++) {
      if (!this.answers[i] || !this.answers[i].ok) {
        const q = this.data.list[i];
        wrongItems.push({ q: q.q, answer: correctText(q), kp: q.kp, explain: q.explain });
      }
    }
    const map = {};
    this.answers.forEach((a, i) => {
      const q = this.data.list[i];
      if (!map[q.ch]) map[q.ch] = { t: 0, r: 0, title: q.chTitle };
      map[q.ch].t++; if (a.ok) map[q.ch].r++;
    });
    const bars = Object.keys(map).sort((a, b) => a - b).map(k => ({
      ch: k, title: map[k].title, pct: Math.round(map[k].r / map[k].t * 100)
    }));
    const sec = Math.round((Date.now() - this.t0) / 1000);
    const d = store.load();
    d.history.unshift({ date: Date.now(), mode: this.mode, label: this.label, total, right, sec });
    d.history = d.history.slice(0, 20);
    store.save(d);
    app.globalData.lastResult = {
      total, right, sec, pct: Math.round(right / total * 100),
      mode: this.mode, week: this.week, ch: this.ch, label: this.label,
      wrong: wrongItems, bars
    };
    wx.redirectTo({ url: '/pages/result/result' });
  },
  quit() { wx.navigateBack(); }
});
