# 自定义搭档与资源

在「搭档档案 → 资源管理」或「系统设置 → 自定义资源」点击「打开目录与模板」。资源默认在 %APPDATA%\crimson-sweeper\mods，实际位置见游戏界面。模板首次打开时复制，后续不会覆盖。复制 _示例 文件夹为 Nova，保留 portrait.png 并编辑 character.json，点「重新加载」，在「角色预览」切换搭档。以下为目录示意。

```
mods/
  _示例/                 以下划线开头的目录不会加载
  Nova/
    character.json
    portrait.png
    smile.webp
    street.png
  media.json
  title.webp
  field.png
  night.ogg
  click.wav
```

## 角色

使用 UTF-8 的标准 JSON，不带注释和尾逗号。完整可用的单图示例在 app/template。以下多套服装示例需备齐上图文件。

```json
{
  "name": "NOVA · 新星",
  "bio": "夜间插画师，爱好爵士乐。",
  "color": "#49F5D7",
  "skins": [
    {"name": "常服", "hero": "portrait.png", "faces": ["portrait.png","smile.webp"]},
    {"name": "街头", "atlas": "street.png"}
  ],
  "lines": {"hello":["又见面啦！"], "touch":["想听哪首？","我在。"]}
}
```

- 文件名写同目录的实际文件名，不使用网址、子路径或快捷方式。图片支持 PNG、WebP、JPG。单图与 hero 等比例居中。建议透明正方形。hero 可省略，主菜单会使用当前服装的图集表情。
- faces 是独立单图数组。顺序为默认、微笑、思考、疑惑、紧张、惊讶、得意、害羞、沮丧、胜利、失败、闭眼。缺失尾部表情回退第一张。也可用 atlas 替代 faces，整张图要求宽高比 4:3，四列三行等大方格，从左上开始按相同顺序排列。示范见 app/cast。
- 台词每类为非空字符串数组，推荐单句 20 字以内。省略的事件回退 REI。按上述用法添加至 lines。
- hello 启动、new 开局、first 首翻、chain 连锁、fast 连点、idle 闲置、hint 提示、few 计数低、near 临近过关、win 胜利、record 刷新纪录、streak 连胜、lose 失败、losses 连败、touch 点立绘、switch 换人、dress 换装。每次依场景抽取，重要事件优先。

## 背景和声音

在 mods 根目录创建 media.json，可只保留想替换的键。音乐、音效使用本地 WAV、MP3、OGG。音乐循环，建议先在资源页试听。背景铺满并居中裁边，菜单与棋盘装饰仍然显示。

```json
{"home":"title.webp","game":"field.png","music":"night.ogg","tap":"click.wav"}
```

音效键为 tap、open、flag、hint、win、lose。损坏文件请更换后重新加载。若替换同名图片后仍见缓存，请换新文件名。「恢复默认」只禁用自定义资源并重置搭档显示偏好，不删除文件。「重新加载」重新启用资源。不要把个人文件放进游戏安装目录。
