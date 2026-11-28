<p align="center">
  <img src="assets/milk-tea-glass.webp" alt="" width="96">
</p>

<h1 align="center">随心选 · 今日茶会</h1>

<p align="center">用七种有动画的玩法做随机选择，或每天来茶会解一道奶茶配方谜题。</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-24%2B-339933?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white" alt="Node.js 24+">
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black" alt="原生 JavaScript">
  <img src="https://img.shields.io/badge/Database-SQLite-0F80CC?style=flat-square&amp;logo=sqlite&amp;logoColor=white" alt="SQLite">
</p>

<p align="center"><strong>中文</strong> | <a href="README_EN.md">English</a></p>

## 实机画面

<p align="center"><img src="docs/screenshots/tea-daily.jpg" alt="今日茶会每日挑战，配料选择和试做笔记并排显示" width="820"></p>

| 随心选 · 转盘 | 今日茶会 · 手机练习 |
| :---: | :---: |
| <img src="docs/screenshots/selector-wheel.jpg" alt="转盘显示六个自定义选项" width="450"> | <img src="docs/screenshots/tea-practice-mobile.jpg" alt="手机上的自由练习配方和命中记录" width="216"> |

## 今日茶会怎么玩

从首页点「今日茶会」即可开玩。茶底、奶和小料各有 4 种，合计 64 种配方。每次选三样提交，笔记会记下**命中几种**和**还剩多少种候选配方**。用最多 7 杯找出答案。刚开始可以一次只换一种配料，比较两杯的命中数。

- **每日挑战**在北京时间零点换题。同一天的配方一致，试做记录自动保存，刷新后可续玩。每天解出配方可延续连胜。
- **自由练习**随时开始。每局结束后点「再调一杯」换配方，练习不计入每日连胜。

## 随机选择器

| 操作 | 说明 |
| --- | --- |
| 自己填选项 | 吃什么、去哪玩、喝哪杯都可以，每行填一个，重复项自动合并。 |
| 选奶茶 | 按店铺和饮品分类挑选，移除暂时不想喝的饮品，再保存清单。 |
| 开始随机选择 | 选择转盘、刮刮乐、幸运号码、扭蛋、幸运摇一摇、盲盒或金光翻牌，也可以随机选择玩法。支持完整动画和快速揭晓。 |
| 回看结果 | 保留最近 50 次结果，可回看、复制或分享。 |

清单内每个选项的机会相同。转盘最多支持 24 个选项，其他玩法可从完整清单中选择。

## 快速开始

安装 **Node.js 24 或更新版本**，在项目目录运行以下命令，无需安装运行时依赖。

```sh
node server.js
```

打开 [http://localhost:3000](http://localhost:3000)。修改页面后需要重启服务。可通过 `PORT` 修改端口。

## 存档与管理

个人清单、最近结果和每日茶会进度保存在当前浏览器。服务器用 SQLite 保存公共饮品清单，以及选择器的匿名完成次数。右上角「管理员入口」支持清单搜索、增删改、CSV 导入导出和统计查询，默认账号为 `admin`，密码为 `admin123`。

## 目录与测试

| 文件 | 用途 |
| --- | --- |
| `index.html`、各玩法 CSS | 随机选择器和茶会入口 |
| `tea-game.js`、`tea-game.css` | 配方谜题、笔记、每日进度与布局 |
| `server.js`、`catalog.json` | 静态页面服务、公共饮品与管理接口 |
| `tests/`、`docs/screenshots/` | 自动化测试与浏览器实机截图 |

```sh
node --test tests/*.test.cjs
node tests/selector-flow.cjs
```

规则测试覆盖全部 64 种配方的可解性、日更轮换和存档读取。浏览器流程测试需要 Playwright 和 Chrome，也可设置 `TEA_BROWSER=msedge` 使用 Edge。
