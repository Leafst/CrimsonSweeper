# 绯红雷区 / CRIMSON SWEEPER

**[下载 Windows x64 便携版](https://github.com/Leafst/CrimsonSweeper/releases/latest/download/CrimsonSweeper-Win64.zip)** · [版本记录](https://github.com/Leafst/CrimsonSweeper/releases) · [推理算法](ALGORITHM.md) · [测试说明](TESTS.md)

![第二季搭档档案](docs/v2-1280cast.png)

Windows x64 离线单机版 2.0。解压整个便携包，双击 CrimsonSweeper.exe。请保留同目录的 DLL、locales 和 resources。无需安装 Node.js。程序未签名。

## 第二季 · 搭档与复盘

[更新日志](CHANGELOG.md) · [自定义资源与台词](CUSTOM.md)

- 搭档档案支持选择、换装、点表情、预览台词和放大立绘。系统设置可调互动间隔、大小、水平位置及透明度。游戏中点击立绘触发互动。
- 挑战课堂可选任意残局或教学章节。教学请按箭头和对话操作。残局按 H 查看单步推理，「解题手记」列出后续步骤与雷位。
- 战绩档案列出最近 60 局回放，包含生成后的中断、教学、残局和复练。容量不足时淘汰最旧项。按「历代战绩」查原有普通对局。回放从零开始，速度按钮循环切换，悬停分析框看依据。时间不含暂停。导出为包含答案的 JSON，仅供外部留存，不支持导回。
- 复练从当前帧开始，终局会退回上一步。复练使用原固定雷盘，即使回到首击前也不重新布雷。复练、教学、残局与重玩不计普通成绩。分组统计从 2.0 开始，最佳时间和累计成绩沿用旧档。成就没有解锁用途。
- 新增 app/partner.js、resources.js、review.js、studio.js、puzzles.js。node tests/puzzles.js 重新生成题库，npm run v2 在隔离测试目录运行第二阶段交互、回放与截图测试。

## 开始游戏

![实战界面](docs/v2-1280game.png)
![回放分析](docs/v2-1280film.png)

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
