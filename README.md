# 鸭鸭研究所

一个关于“鸭鸭是 gay”的玩笑网站。纯静态页面，无框架、无构建步骤、无外部依赖。

## 页面里有什么

- **鉴定报告**：综合 Gay 指数、鸭鸭成分表和一份被驳回的申诉
- **Gaydar 现场**：会扫描、会嘟嘟响、会撒彩虹纸屑的 100% 检测终端，扫描目标就是鸭鸭本人
- **证据链**：四条让人无法反驳的“证据”
- **数据曲线**：2019—2026 年稳步上升的 Gay 指数
- **鸭鸭语录**：十句鸭鸭最想销毁的发言，可随机切换
- 一些额外的小彩蛋：反对按钮、滚动出现动画、移动端适配、减少动态效果支持

## 使用的图片

- `assets/yaya-a.jpg` — 鸭a，用于首页的圆形认证照
- `assets/yaya-b.jpg` — 鸭b，用于 Gaydar 扫描目标和鸭鸭语录头像
- `assets/yaya-a-icon.png` — 从鸭a裁切出的 128×128 图标，用于浏览器图标、页眉/页脚标志、按钮和语录装饰

## 本地打开

直接双击 `index.html` 即可；或者起一个本地静态服务器：

```bash
python -m http.server 8000
# http://localhost:8000
```

## 部署到 GitHub Pages

1. 打开仓库 **Settings → Pages**
2. **Build and deployment** 选择 **Deploy from a branch**
3. Branch 选择 `main`，目录选择 `/ (root)`，点击 **Save**
4. 稍等片刻，页面应该会出现在 `https://<用户名>.github.io/<仓库名>/`

## 文件结构

```text
.
├── index.html          # 页面结构与内联 SVG 认证环
├── styles.css          # 全部样式、响应式与动画
├── script.js           # Gaydar、语录切换、反对按钮、滚动动画
├── assets/
│   ├── yaya-a.jpg      # 鸭a
│   ├── yaya-b.jpg      # 鸭b
│   └── yaya-a-icon.png # 由鸭a裁切的站点图标
└── README.md
```
