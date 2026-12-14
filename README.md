# 培训海报生成器 · Training Poster Generator

填表即可生成培训海报，导出 1080×1440 PNG。无需安装、无需注册、无后端，数据只留在浏览器本地。

适合：企业内训、公开课、训练营、读书会、社区活动等需要快速出海报的场景——尤其是没有设计师、又不想打开专业设计软件的时候。

## 功能

- 4 种模板：经典竖版 / 大字冲击 / 极简留白 / 上下分栏
- 4 套配色，可随机搭配
- 实时预览，中文自动换行
- 一键导出 PNG（1080×1440，适合微信群、朋友圈、小红书）
- 配置导入 / 导出 JSON，方便复用同一场活动的版式
- 自动记住上次填写的内容（localStorage）

## 使用

直接用浏览器打开 `index.html` 即可。也可以起一个本地服务器：

```bash
npx serve .
# 或
python3 -m http.server 8000
```

## 开发

零依赖，原生 HTML/CSS/JS + Canvas。

```bash
node --test        # 运行单元测试
```

目录：

```
index.html          页面结构
src/styles.css      表单与预览样式
src/poster.js       配色、模板、换行与校验（可测试的纯逻辑）
src/app.js          Canvas 绘制与交互
examples/           示例配置 JSON，可直接导入
test/               node:test 单元测试
```

## 路线图

- [ ] 二维码图片上传（报名码直接印上海报）
- [ ] 更多尺寸：横版 1920×1080、方版 1080×1080
- [ ] 背景图上传与裁切
- [ ] 模板贡献指南与模板市场（社区提交）

## 参与贡献

欢迎提交新模板、新配色和翻译。见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## License

[MIT](LICENSE)
