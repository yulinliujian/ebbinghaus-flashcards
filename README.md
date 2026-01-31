# 艾宾浩斯记忆卡片 - 免费在线部署指南

这是一个基于艾宾浩斯遗忘曲线的智能记忆卡片系统，可以通过以下几种免费方式部署到线上：

## 🚀 快速部署方案

### 方案一：GitHub Pages (推荐 ⭐)

**优点**：完全免费、稳定、与GitHub集成、支持自定义域名

**部署步骤**：

1. **创建GitHub仓库**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/flashcards.git
   git push -u origin main
   ```

2. **启用GitHub Pages**
   - 进入仓库Settings页面
   - 找到"Pages"选项
   - Source选择"Deploy from a branch"
   - Branch选择"main"，文件夹选择"/(root)"
   - 点击Save

3. **访问网站**
   - 等待2-3分钟部署完成
   - 访问：`https://你的用户名.github.io/flashcards`

### 方案二：Netlify (拖拽部署 ⭐⭐)

**优点**：拖拽部署、自动HTTPS、支持表单处理、可自定义域名

**部署步骤**：

1. **方法一：拖拽部署**
   - 打开 [netlify.com](https://www.netlify.com/)
   - 注册/登录账号
   - 将项目文件夹拖拽到页面上的部署区域
   - 自动生成免费域名

2. **方法二：Git部署**
   - 连接GitHub账号
   - 选择你的仓库
   - 自动部署

### 方案三：Vercel (开发体验最佳 ⭐⭐⭐)

**优点**：零配置部署、全球CDN、自动HTTPS、优秀的开发体验

**部署步骤**：

1. **导入项目**
   - 打开 [vercel.com](https://vercel.com/)
   - 点击"New Project"
   - 导入GitHub仓库

2. **配置部署**
   - Framework Preset: "Other"
   - Root Directory: "."
   - 点击"Deploy"

### 方案四：Surge.sh (命令行部署)

**优点**：极简命令、无限制免费带宽、快速部署

**部署步骤**：

1. **安装Surge**
   ```bash
   npm install -g surge
   ```

2. **部署项目**
   ```bash
   cd 项目目录
   surge
   ```

3. **自定义域名**
   ```bash
   surge --domain flashcards.surge.sh
   ```

### 方案五：Firebase Hosting

**优点**：Google基础设施、全球CDN、支持SPA

**部署步骤**：

1. **安装Firebase CLI**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   ```

2. **配置firebase.json**
   ```json
   {
     "hosting": {
       "public": ".",
       "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
       "rewrites": [
         {
           "source": "**",
           "destination": "/index.html"
         }
       ]
     }
   }
   ```

3. **部署**
   ```bash
   firebase deploy
   ```

## 📱 移动端适配优化

程序已包含响应式设计，在移动设备上也能良好运行。为获得更好的体验：

- 添加到主屏幕（PWA功能）
- 使用全屏模式浏览
- 确保网络连接稳定

## 🔒 数据安全说明

- 当前版本使用浏览器本地存储（localStorage）
- 数据仅存储在用户设备中
- 如需云端同步，可考虑集成Firebase或Supabase

## 🌐 自定义域名设置

### GitHub Pages自定义域名

1. 在仓库根目录创建`CNAME`文件：
   ```
   yourdomain.com
   ```

2. 配置DNS：
   - 类型：CNAME
   - 名称：@
   - 值：你的用户名.github.io
   - TTL：自动

### Netlify自定义域名

1. 在Netlify控制台添加域名
2. 配置DNS记录：
   - 类型：CNAME
   - 名称：@
   - 值：your-site.netlify.app

## 🔄 自动更新部署

### GitHub Actions自动部署

创建`.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./
```

## 📊 性能优化建议

1. **图片优化**：如需添加图片，使用WebP格式
2. **代码压缩**：生产环境可压缩HTML/CSS/JS
3. **CDN加速**：使用免费的CDN服务
4. **缓存策略**：设置适当的浏览器缓存

## 🆓 免费资源限制对比

| 平台 | 流量限制 | 存储空间 | 自定义域名 | 构建次数 |
|------|----------|----------|------------|----------|
| GitHub Pages | 100GB/月 | 1GB | 免费 | 300次/月 |
| Netlify | 100GB/月 | 100GB | 免费 | 300次/月 |
| Vercel | 100GB/月 | 100GB | 免费 | 无限制 |
| Surge | 无限制 | 无限制 | $20/月 | 无限制 |

## 🚀 推荐部署选择

**新手用户**：推荐Netlify拖拽部署
**开发者**：推荐Vercel或GitHub Pages
**长期项目**：推荐GitHub Pages + 自定义域名

## 📞 技术支持

如在部署过程中遇到问题，可以：
1. 查看各平台官方文档
2. 提交GitHub Issue
3. 参考社区教程

部署成功后，您的艾宾浩斯记忆卡片系统就可以在任何地方通过浏览器访问了！