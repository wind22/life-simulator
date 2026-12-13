# life-simulator · 人生模拟器 · 林小满的故事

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

使用 GitHub Pages 的分支部署，选择 `main` 分支下的 `/docs` 目录。游戏资源全部内嵌在 `docs/index.html`，无需后端服务或外部资源。

更新剧情和界面后，运行 `npm test` 和 `npm run build:pages`。将更新后的 `docs/index.html` 与源码一起提交并推送到 `main`，即可更新已配置的网站。
