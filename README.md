# 机器学习学习中心 · 微信小程序工程

## 导入
1. 打开微信开发者工具 → 导入项目；
2. 目录选本文件夹（`miniprogram`）；
3. AppID：选“测试号”，或在 `project.config.json` 里把 `touristappid` 换成你的 AppID；
4. 点“编译”，模拟器出现首页。

## 页面
- `pages/index`：首页（4 周路线、进度、入口）
- `pages/learn`：阶段章节列表
- `pages/chapter`：章节精读（图 + 重点 + 全文）
- `pages/quiz`：答题（选择/填空/判断，答对自动下一题）
- `pages/result`：成绩与错题解析
- `pages/wrong`：错题本
- `pages/history`：学习记录与报告
- `pages/tasks`：38 道教材习题 + 参考答案

## 数据
- `data/bank.js`：974 道题（单选 649 / 多选 23 / 填空 178 / 判断 124）
- `data/learn.js`：4 周、13 章、71 节、255 条要点、13 张图
- `data/bank.js` 里也含 38 道教材习题
- `images/ch1.png … ch13.png`：章节示意图

改题后重新生成：

```bash
cd quiz
python build_mp.py
```

## 进度
存在 `wx.setStorageSync('mlquiz_v1')`，本机有效；换手机/清缓存会丢。
要老师看全班，需要开通云开发数据库，把 `stats/wrong/learned` 上报；当前未接后端。

## 发布
- 本地预览：编译即可；
- 手机预览：登录 + 可用 AppID，点“预览/真机调试”；
- 正式上线：先看 `RELEASE.md`（备案 → 类目/隐私 → 上传 → 审核 → 发布）。

## 关于与隐私
`pages/about` 已加“关于与隐私”页，说明不收集个人信息、学习记录只存本机；审核时更容易说明。


---

## 界面预览（H5 伴学版）

> 微信小程序与随附 H5 版共享同一套章节、题库与学习功能；H5 版可直接用浏览器打开 `h5/index.html`。

| 首页 | 章节学习 |
| --- | --- |
| ![首页](docs/screenshots/h5-home.png) | ![章节学习](docs/screenshots/h5-learn.png) |
| **章节精读** | **答题** |
| ![章节精读](docs/screenshots/h5-reader.png) | ![答题](docs/screenshots/h5-quiz.png) |
| **结果页** | **教材习题** |
| ![结果页](docs/screenshots/h5-result.png) | ![教材习题](docs/screenshots/h5-tasks.png) |
