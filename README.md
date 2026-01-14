# GLM-Image AI 生图平台

一个基于 GLM-Image API 的 AI 图片生成平台，API Key 仅存储在浏览器本地，安全可靠。

## 功能特性

- 🎨 AI 图片生成 - 输入描述自动生成精美图片
- 🔑 本地 API 管理 - API Key 仅存储在浏览器本地，不经过服务器
- 📥 图片下载 - 支持一键下载生成的图片
- 📜 生成历史 - 自动保存生成记录
- ⚙️ 简单配置 - 通过设置面板轻松配置 API Key

## 安全说明

- ✅ API Key 仅存储在用户浏览器 localStorage 中
- ✅ API Key 直接从前端发送到 GLM-Image API，不经过服务器存储
- ✅ 服务器无敏感信息，可安全部署到公网
- ✅ 支持每个用户使用自己的 API Key

## 项目结构

```
glm_image_platform/
├── server.js           # 后端服务器 (Express.js)
├── package.json        # 项目配置
├── .env.example        # 环境变量示例
├── .env                # 环境变量（本地开发，不提交到 Git）
├── .gitignore         # Git 忽略文件
├── public/            # 前端文件
│   ├── index.html     # 主页面
│   ├── style.css      # 样式文件
│   └── app.js         # 前端逻辑
└── README.md          # 项目说明
```

## 安装运行

### 1. 安装依赖

```bash
npm install
```

### 2. 启动服务

```bash
npm start
```

### 3. 访问应用

打开浏览器访问：http://localhost:3000

### 4. 配置 API Key

1. 点击右上角 ⚙️ 设置按钮
2. 输入你的 GLM-Image API Key
3. 点击保存

## 获取 API Key

1. 访问 [智谱 AI 开放平台](https://open.bigmodel.cn/)
2. 注册/登录账号
3. 获取 API Key（格式：`id.secret`）
4. 在应用设置中填入 API Key

## API 接口

### POST /api/generate

生成图片接口

**请求头：**
```
X-API-Key: <your-api-key>  # 可选，优先级高于服务器配置
```

**请求体：**
```json
{
  "prompt": "一只可爱的橘猫，坐在窗台上...",
  "model": "glm-image",
  "apiKey": "your-api-key"  # 可选，也可通过请求头传递
}
```

**响应：**
```json
{
  "data": [
    {
      "url": "https://..."
    }
  ]
}
```

### GET /api/image-proxy

图片代理下载接口（避免 CORS）

**参数：**
- `url`: 图片 URL（需 URL 编码）

## 开发模式

使用 nodemon 自动重启：

```bash
npm run dev
```

## 部署到 GitHub

项目已移除所有敏感信息，可直接部署：

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

## 技术栈

- **后端：** Node.js + Express
- **前端：** 原生 HTML/CSS/JavaScript
- **API：** GLM-Image API (智谱 AI)
- **存储：** localStorage（浏览器本地）

## 配置说明

### 环境变量 (.env)

```env
# 服务器 API Key（可选，用于服务器端默认配置）
GLM_API_KEY=

# 服务端口
PORT=3000
```

**注意：** `GLM_API_KEY` 主要用于开发调试，生产环境建议由用户在前端配置自己的 API Key。

## 注意事项

1. API Key 仅存储在浏览器本地，清除浏览器数据会丢失
2. API 调用可能有配额限制，请查看智谱 AI 官方文档
3. 生成图片需要一定时间，请耐心等待
4. 建议使用 HTTPS 部署以保护 API Key 传输安全

## License

MIT
