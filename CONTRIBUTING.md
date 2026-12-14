# 参与贡献

欢迎提交模板、配色、翻译和 bug 修复。

## 新增配色
在 `src/poster.js` 的 `THEMES` 里加一组 `{ bg, panel, accent, text, sub }`，
并在 `index.html` 的配色下拉框里加对应选项。

## 新增模板
在 `src/app.js` 的 `draw()` 里加一个分支，模板名同步加到
`src/poster.js` 的 `TEMPLATES` 和 `index.html` 的模板下拉框。

## 提交前
- 运行 `node --test`，确保测试通过
- 在浏览器打开 `index.html`，逐个模板导出一张 PNG 目检：文字不溢出、不裁切
- PR 描述里附上新模板/配色的导出图
