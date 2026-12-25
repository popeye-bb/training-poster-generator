# 更新日志 · Changelog

本项目每日维护一次，记录真实发生的改动；没有功能改动的日子只做巡检并在此留痕。

## 2026-12-25

- 修复亮点标签（chips）画出海报右缘的问题：此前 4 个较长标签排成一行不换行（如「零基础也能跟上」等 4 个标签会画到 x=1208，超出 1080 画布被裁掉）。新增纯函数 `parseHighlights`（分隔符除 `,`/`，` 外也认 `、`、`;`、`；` 与换行，此前用顿号/分号分隔会画成一个巨型标签）与 `layoutChips`（按内容宽度自动换行、单个超宽标签以省略号截断），`src/app.js` 的 `chips()` 改用两者；默认三标签的单行布局不变。
- 补测试 3 个（分隔符解析与上限、换行布局、超宽截断），单元测试由 18 个增至 21 个，全部通过。
- 巡检：开放 issue 为 0；GitHub 最新提交为 2026-12-24 的每日维护提交；`src/poster.js`、`src/app.js`、`test/poster.test.js`、`index.html`、`CHANGELOG.md` 本地与 GitHub 逐文件 SHA 一致，`README.md` 本地仍落后于 GitHub（缺 moments 说明），本次未动。

## 2026-12-24

- 修复 GitHub 版 `index.html` 缺「亮点标签」输入框的问题：`src/app.js` 的亮点标签（chips）绘制与配置字段 `highlights` 一直在，但表单里没有对应元素，亮点标签永远画不出来，导入配置里的 `highlights` 也会在读取时被丢掉。已按 GitHub 现版为底补回该输入框（保留朋友圈宣发工作台入口链接，未用本地旧版覆盖）。
- 补回归测试 1 个（`CONFIG_FIELDS` 每个字段在 `index.html` 里都有对应表单元素），单元测试由 17 个增至 18 个，全部通过。
- 巡检：开放 issue 为 0；GitHub 最新提交为 2026-12-23 的每日维护提交；`src/poster.js`、`src/app.js`、`test/poster.test.js`、`CHANGELOG.md` 本地与 GitHub 逐文件 SHA 一致，`index.html` 与 `README.md` 本地落后于 GitHub（缺 moments 入口与说明），本次只补 `index.html` 的亮点标签框。

## 2026-12-23

- 续修 `posterFilename` 两个边角：标题恰为 Windows 保留设备名（`CON`/`PRN`/`AUX`/`NUL`/`COM1-9`/`LPT1-9`，带任何扩展名都保留）时在词干后加下划线（如 `CON_.png`），此前在 Windows 上无法保存；80 字限长改按码点截断，不再把 emoji 切成孤立代理字符，截断后露出的尾部点/空格也一并去掉。
- 补测试 2 个（保留设备名、emoji 截断），单元测试由 15 个增至 17 个，全部通过。
- 巡检：开放 issue 为 0；GitHub 最新提交为 2026-12-22 的每日维护提交，本地副本与 GitHub 一致（逐文件 SHA 核对）。

## 2026-12-22

- 修复下载文件名未清洗的问题：标题含 `/`、`:`、`?` 等文件名非法字符（或首尾点/空格）时，浏览器会静默改名或截断。新增 `posterFilename` 统一清洗（非法字符转空格、折叠空白、去首尾点、限长 80 字、全非法时回退 `poster.png`），下载按钮改用它。
- 补测试 2 个（非法字符清洗、回退与限长），单元测试由 13 个增至 15 个，全部通过。
- 巡检：开放 issue 为 0；GitHub 最新提交为 2026-12-21 的每日维护提交，本地副本与 GitHub 一致（逐文件 SHA 核对）。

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
