# 澪与未完的地图 · MioMap

和澪一起沿河踏勘，用数字推断积水的位置，找出所有能通行的格子。这是一款由《绯红雷区》延续而来的 Windows 单机扫雷游戏，支持离线游玩。

**[下载 MioMap 3.2.0 · Windows x64](https://github.com/Leafst/CrimsonSweeper/releases/download/v3.2.0/MioMap-3.2.0-Win64.zip)**　[所有版本](https://github.com/Leafst/CrimsonSweeper/releases)

完整解压后，双击 `MioMap.exe` 即可开始。请保留同目录的文件。程序未签名，旧版玩家可沿用本机的设置和战绩。

![澪与未完的地图 · 晴空车站](docs/river-home.png)

## 第一次踏勘

选「推理踏勘」和「休闲」，点击「出发踏勘」。左键翻开任意一格，数字代表周围八格中有几处积水。右键放置或撤回路标，翻开全部可通行格就能获胜。

卡住时按 **H** 查看下一步的推理依据。按 **Esc** 暂停，**F2** 重开。想再试一次，可以在「战绩档案」回到关键一步，从那里开始复练。

![踏勘地图与路线选择](docs/survey.png)

## 走累了，去长椅坐坐

完成普通对局就能逐步解锁「长椅地图」的六章故事，输赢都算。主页的 **SCENE** 可以分别设置菜单和对局背景。想回看故事插画和胜利纪念图，可以从「搭档档案」打开图鉴。

[完整指南](GUIDE.md) · [更新记录](CHANGELOG.md) · [自定义背景和声音](CUSTOM.md) · [推理算法](ALGORITHM.md) · [测试说明](TESTS.md)

## 从源码运行

在 Windows x64 上安装 Node.js 24，进入项目目录后运行以下命令。

```sh
npm ci
node node_modules/electron/install.js
npm start
```

使用 `npm test` 检查规则和推理，`npm run build` 生成便携版目录。
