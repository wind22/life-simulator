# 人生模拟器 2.0 · 林小满的故事

[在线试玩](https://wind22.github.io/life-simulator/) · [下载单文件离线版](https://github.com/wind22/life-simulator/raw/refs/heads/main/docs/index.html)

九月，18 岁的林小满带着 3,000 元来到花城。每月房租和生活费要花掉 2,200 元。你会先去花市上早班，还是赴高不帅的约？

## 自由人生

- **本月安排** 每个月有 3 点行动力，可以找工作、进修、约会、管理资产、创业或休息。月底自动发薪、交租和结算企业盈亏，没用完的行动力会用来休息。
- **职场与生意** 六个行业共 30 个岗位，工作有各自的任务、绩效与晋升条件。还可以开花店、插画工作室、烘焙坊或软件公司，招聘员工、调价、研发和上市。
- **家庭与逆袭** 20 岁后可以结婚。婚前协议、账本和证人会影响花店争产案的结果。做过环卫工，就有机会从花市的剩花开始创业。
- **日历与结局** 点日期快进，遇到剧情会停下。30 岁起可预览结局并提前结束，80 岁自动结局。净资产为负时优先进入债务结局。共有 41 项成就、35 种结局，多次游玩的图鉴会保留。
- **履历与小传** 点预计结余查看账单，点履历查看明细或撤销上一步，点个人档案换装、查看人物关系与人生小传。

右上角的齿轮可以切换回从 20 岁开始的经典剧情，两个模式的存档互相独立。键盘 1、2、3 对应剧情选项，Esc 关闭弹窗。音乐默认关闭，点击音符开启。

## 存档

进度自动保存在当前浏览器中。卡片右上角的书签和存档菜单里的三个手动存档可以跨周目保留。存档不在不同设备、浏览器和离线文件间同步，清理站点数据会清除存档。禁用本地存储时，进度只在当前页面有效。

## 开发

使用 Node.js 22.12 或更新版本。

- 运行 `npm ci` 安装依赖。
- 运行 `npm run dev` 启动开发服务。
- 运行 `npm test` 验证经典剧情、月度收支、快进、存档重放、争产创业路线和随机人生。
- 运行 `npm run build` 生成包含全部插图和游戏逻辑的 `dist/index.html`。

## 文件

- `src/simulation.js` 管理月份、行动、事件和月末结算。
- `src/careers.js`、`finance.js`、`business.js`、`love.js` 提供职业、理财、经营和关系规则。
- `src/events.js`、`legacy.js` 定义生活事件、成就和结局。
- `src/main.jsx`、`Dashboard.jsx`、`Activities.jsx`、`LifePanels.jsx` 实现游戏界面和存档。
- `src/Classic.jsx`、`story.js`、`Panels.jsx` 保留经典剧情模式。
- `src/ui.jsx`、`style.css`、`sim.css`、`art/`、`sound.js` 包含像素界面、场景和合成音乐。

## GitHub Pages

`main` 保存源码和打包好的 `docs/index.html`。GitHub Pages 从 `gh-pages` 分支的根目录发布游戏。图片和脚本都已内嵌，无需后端服务。

更新剧情或界面后，在 `main` 上运行 `npm test` 和 `npm run build:pages`，将源码与 `docs/index.html` 一起提交并推送。然后在仓库根目录运行以下命令，把 `docs` 的内容发布到网站。

```sh
git fetch origin gh-pages
git worktree add --detach ../life-simulator-deploy origin/gh-pages
cp docs/index.html ../life-simulator-deploy/index.html
git -C ../life-simulator-deploy add index.html
git -C ../life-simulator-deploy commit -m "更新游戏页面"
git -C ../life-simulator-deploy push origin HEAD:gh-pages
git worktree remove ../life-simulator-deploy
```

可以在 [GitHub Actions](https://github.com/wind22/life-simulator/actions) 查看构建和部署进度。
