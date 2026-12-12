# 绯红雷区 / CRIMSON SWEEPER

**[下载 Windows x64 便携版](https://github.com/Leafst/CrimsonSweeper/releases/latest/download/CrimsonSweeper-Win64.zip)** · [版本记录](https://github.com/Leafst/CrimsonSweeper/releases) · [推理算法](ALGORITHM.md) · [测试说明](TESTS.md)

![绯红雷区游戏预览](preview.jpg)

Windows x64 离线单机版 1.0。解压整个便携包，双击 CrimsonSweeper.exe。请保留同目录的 DLL、locales 和 resources。无需安装 Node.js。程序未签名。

## 开始游戏

默认无猜休闲。选择玩法、推理级别、尺寸，点「出击」，在棋盘任意处左击。首击后才生成，计时从落盘开始。自定义支持宽 4–40、高 4–30、雷数 1 至格数减一。极密或极稀的特殊组合可能没有匹配所选逻辑等级的解，等待中可用 F2 取消。

- 左键翻开，右键插旗或撤旗。数字表示周围八格中的雷数。双击已翻开的数字，旗数匹配时翻开周围未标格。插错旗可能触雷。
- 翻开全部非雷格即获胜。剩余雷数按总数减去旗数显示，负值表示超标。
- H 显示推理依据并框出目标。坐标从左上角 (1,1) 开始，先列后行。经典模式无法确定时不会推荐猜测。
- Esc 暂停或恢复，切走活动对局自动暂停。暂停及结算界面可按原首击重玩同一盘。F2 重开新局，F11 切换全屏。结算页点击复盘查看棋盘。
- 战绩按完成局统计，含使用提示的对局并做标记。主动中断和重玩不计入。档案保留最近 100 局和累计统计。选关页按模式、推理等级与尺寸显示最快成绩。
- 设置开关与战绩保存在当前 Windows 用户的 Electron 用户数据目录（%APPDATA% 下的 crimson-sweeper）。首次菜单操作后音乐启动。角色、台词可独立关闭，逻辑提示仍可显示。

## 开发与复现

Windows x64、Node.js 24。源码目录执行 npm ci，再执行 node node_modules/electron/install.js 安装本地运行时。首次安装依赖需要网络，本次构建使用 ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ 。npm start 开发运行，npm test 校验规则与求解，npm run input 执行实窗输入，npm run shots 采集截图，npm run build 输出 release/CrimsonSweeper。

app/game.js 管规则，solver.js 管推理，generate.js 管验证与提示，worker.js 负责异步任务。main.js 为桌面入口，ui.js 与 style.css 管界面。app/art 包含生成的原创 REI 主视觉、六表情图集、标题、矢量图标及本地 Anton 字体和许可。中文使用本机微软雅黑及系统回退。audio.js 内含原创 108 BPM 乐曲 Red Shift 的 16 小节音序和合成音效，无外部采样。Electron 及 Chromium 许可随便携目录提供。
