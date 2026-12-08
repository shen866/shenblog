# shen 的博客

站点使用 Hugo Extended 和 Hextra，通过 GitHub Actions 发布到 [page.shen00.top](https://page.shen00.top/)。

## 本地开发

安装 Hugo Extended 0.160.1（与发布工作流一致），然后在仓库根目录运行：

```sh
bash scripts/setup-hugo.sh
hugo server
```

准备脚本下载并校验固定版本的主题、搜索和图表脚本、公式样式和字体。准备完成后，Hugo 可以离线构建。运行 `hugo --gc --minify --printPathWarnings` 会在 `public/` 生成可部署的静态文件。

## 内容和发布

- 普通文章放在 `content/blog/`。
- 系列笔记放在 `content/notes/` 的相应章节下。用 `_index.md` 创建有子页的章节，用 `weight` 控制同级侧栏顺序。
- 公开图片和站点图标放在 `static/`。
- GitHub 仓库的 Pages 发布来源使用 GitHub Actions，自定义域名设为 `page.shen00.top`。推送到 `main` 会触发站点构建和发布。

## 音乐

把可以公开分享的音频文件（例如 MP3、M4A、WAV）放进 `assets/audio/`，下次构建会自动加入右下角的悬浮播放器。默认按文件名排列并以文件名显示歌名，可在文件名前加编号控制顺序。封面也放进同一目录，在 `data/music.yaml` 中按音频文件名配置歌名、歌手和封面文件名。

```yaml
01-example.mp3:
  title: 歌名
  artist: 歌手
  cover: 01-example.jpg
```

## 文字墙

在 shenblog 项目的 Codex 会话中使用 [$shenblog-quote-wall](.agents/skills/shenblog-quote-wall/SKILL.md) 重排文字墙。Skill 只给新增或变动的文章评分，将结果写入 `data/articleQuality.json`，更新本地候选 `data/quoteWallCandidates.json`，并打开浏览器试排。需要 Node.js 22.18+ 和 Hugo Extended。首次使用时在仓库根目录运行 `npm ci`。

也可直接打开已有候选进行试排，运行：

```sh
npm run quote-wall -- open-preview
```

在[本地文字墙试排页](http://127.0.0.1:1314/)可以继续输入或随机尝试 Seed。确认三个宽度的预览后点击「选用并保存」。将生成的 `data/quoteWall.json` 随文字墙更新一并提交。站点使用已选用的排版。
