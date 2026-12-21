# 更新日志 · Changelog

本项目每日维护一次，记录真实发生的改动；没有功能改动的日子只做巡检并在此留痕。

## 2026-12-21

- 修复导入配置无校验的问题：新增 `parseConfig`（解析 + 校验 + 归一化），导入非法 JSON 或校验不通过的配置时弹窗报错、不再抛未捕获异常或把数字/对象塞进表单；部分配置导入时缺失字段填默认值、未知键丢弃，不再残留上一张海报的旧值。localStorage 恢复的配置同样先校验再应用。
- 补测试 2 个（非法 JSON/非法配置拒绝、部分配置归一化），单元测试由 11 个增至 13 个，全部通过。
- 巡检：开放 issue 为 0；GitHub 最新提交仍为 2026-12-18，12-19、12-20 的本地改动与本次一并提交。

## 2026-12-20

- 修复 `validateConfig` 两个校验漏洞：theme 改用 `Object.hasOwn` 判断，`toString`/`constructor` 等继承属性名不再冒充合法配色（此前会通过校验、绘制时取到函数而非配色对象）；可选文本字段（subtitle/speaker/time/place/signup/org/highlights）为非字符串时报错，避免导入 JSON 里数字/数组字段在绘制时 `.trim()`/`.split()` 抛异常。
- 补测试 2 个（继承属性名 theme、非字符串可选字段），单元测试由 9 个增至 11 个，全部通过。
- 巡检：开放 issue 为 0；GitHub 最新提交仍为 2026-12-18，本次一并带上 2026-12-19 的本地改动落库。

## 2026-12-19

- 修复 `validateConfig` 对畸形配置抛异常的问题：传入 `null`、非对象或非字符串标题时改为返回错误列表，不再抛 `TypeError`；未知的 template/theme 仍照常报错。
- 补测试：未知 template/theme、畸形配置不抛异常、单字宽于行宽时 `wrapText` 不丢字、示例配置 `examples/ai-training.json` 校验通过。单元测试由 5 个增至 9 个，全部通过。
- 巡检：开放 issue 为 0。

## 2026-12-18

- 新增本更新日志，确立每日维护节奏：巡检 issue、跑单元测试、做一处小而真实的改进并记录。
- 巡检：开放 issue 为 0；本地单元测试 5/5 通过（wrapText、validateConfig、themes/templates）。

## 2026-12-14

- 首版发布：培训海报生成器，4 种模板、4 套配色、1080×1440 PNG 导出、配置 JSON 导入导出、localStorage 自动保存。
- 新增 Moments Studio（朋友圈宣发工作台，`moments/`）：8 种相框模板、朋友圈九宫格规则预览、切图模式、单图编辑、文案生成、IndexedDB 持久化、离线 ZIP 导出。
