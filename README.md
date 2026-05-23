# 理论起源 · Theory Origin

极简知识库：按学科浏览科学理论及其提出者，回答「谁、何时、提出了什么理论，解决了什么问题？」

## 在线访问

https://1828089490.github.io/theory-origin/

## 功能

- **按学科浏览** — 物理学、化学、生物学、数学、经济学、心理学、天文学、计算机、哲学、社会学、医学、语言学
- **理论卡片** — 展示理论名称、提出者、年份与一句话简介
- **学者详情** — 生平、主要贡献、相关理论列表
- **搜索** — 支持按理论名或学者名检索
- **时间排序** — 默认 / 从古到今 / 从今到古
- **分页浏览** — 每页 12 条，便于翻阅大量条目

## 技术栈

纯静态站点，无需构建工具或后端：

- HTML + CSS + JavaScript
- 数据驱动（`data.js` + `data-extra.js`）
- 支持 GitHub Pages 直接部署

## 本地预览

### 方式一：Python（推荐）

```bash
cd theory-origin
python -m http.server 8765
```

浏览器访问 http://localhost:8765

### 方式二：直接打开

双击 `index.html` 即可在浏览器中查看（部分浏览器对本地脚本的限制较少，推荐使用 HTTP 服务器）。

## 项目结构

```
theory-origin/
├── index.html       # 入口页面
├── styles.css       # 样式
├── app.js           # 浏览、搜索、排序、分页逻辑
├── data.js          # 学科、学者、理论主数据
├── data-extra.js    # 扩充数据（合并到主数据集）
├── start.sh         # 本地启动脚本（可选）
└── README.md
```

## 数据格式

### 学科 `SUBJECTS`

```javascript
{ id: 'physics', name: '物理学', icon: '⚛' }
```

### 学者 `SCIENTISTS`

```javascript
{
  id: 'einstein',
  name: '阿尔伯特·爱因斯坦',
  nameEn: 'Albert Einstein',
  birth: 1879,
  death: 1955,
  nationality: '德国/美国',
  photo: 'https://...',  // 预留字段，当前未启用
  bio: '...',
  contributions: ['...', '...'],
}
```

### 理论 `THEORIES`

```javascript
{
  id: 'special-relativity',
  name: '狭义相对论',
  nameEn: 'Special Relativity',
  scientistId: 'einstein',
  subject: 'physics',
  year: 1905,
  summary: '一句话概述',
  problem: '解决了什么问题',
}
```

新增条目时，在 `data.js` 或 `data-extra.js` 中按上述格式添加即可。

## 部署到 GitHub Pages

1. 将代码推送到 GitHub 仓库
2. 进入仓库 **Settings → Pages**
3. **Source** 选择 `Deploy from a branch`
4. **Branch** 选择 `main`，目录选择 `/ (root)`
5. 保存后等待 1～3 分钟，通过 `https://<用户名>.github.io/theory-origin/` 访问

## 更新内容

```bash
git add .
git commit -m "更新理论库"
git push
```

推送后 GitHub Pages 会自动重新部署。

## License

MIT
