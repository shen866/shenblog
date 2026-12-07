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
