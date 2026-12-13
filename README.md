# life-simulator · 人生模拟器 · 林小满的故事

[在线试玩《人生模拟器》](https://wind22.github.io/life-simulator/)

用浏览器打开打包后的 HTML 即可游玩。键盘 1、2、3 对应三种选择，Esc 关闭弹窗。音乐默认关闭，点击右上角音符开启。

浏览器会在本机自动保存当前人生。右上角书签可以快速存档，底部存档菜单提供三个额外存档位。不同浏览器、不同设备或不同文件路径的存档可能互不通用。浏览器禁用本地存储时只能在当前页面保存。

## 开发

使用 Node.js 22.12 或更新版本。

- 运行 `npm ci` 安装依赖。
- 运行 `npm run dev` 启动本地开发服务。
- 运行 `npm run build` 生成包含全部插图和逻辑的 `dist/index.html`。
- 运行 `node --test` 验证分支和圆满结局。

## 文件

- `src/story.js` 角色、故事、关系和结局
- `src/main.jsx` 操作、存档、回溯
- `src/ui.jsx` 主界面和像素边框
- `src/Panels.jsx` 履历、档案、关系和设置
- `src/style.css` 桌面和移动端样式
- `src/art` 场景和图标
- `src/sound.js` 本地合成的音乐和音效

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
