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

## 文字墙

在 shenblog 项目的 Codex 会话中使用 [$shenblog-quote-wall](.agents/skills/shenblog-quote-wall/SKILL.md) 完成文章评分与选句。Skill 将评分写入 `data/articleQuality.json`，将已校验的摘录写入本地候选 `data/quoteWallCandidates.json`。

在站点预览之外，用另一个终端启动编辑器。需要 Python 3.9+，并确保 Hugo Extended 在 PATH 上。

```sh
python3 scripts/quote-wall/serve.py
```

打开或刷新 [本地文字墙试排页](http://127.0.0.1:1314/)，输入或随机尝试 Seed，确认三个宽度的预览，再点「选用并保存」。将生成的 `data/quoteWall.json` 随文字墙更新一并提交。站点使用已选用的排版。
