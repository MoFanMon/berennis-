# Berennis Cafe Web App

一个功能完整的社交社区应用，包含用户系统、番茄钟、待办事项、社区帖子、私信等核心功能。

## 技术栈

### 前端
- React 18
- React Router v6
- Zustand (状态管理)
- Tailwind CSS
- Socket.IO Client
- Axios
- Lucide React (图标库)

### 后端
- Node.js + Express
- MySQL
- Socket.IO
- JWT (认证)
- bcryptjs (密码加密)
- Multer (文件上传)

## 功能特性

### 用户系统
- 用户注册与登录
- JWT Token 认证
- 个人资料管理
- 头像上传

### 番茄钟
- 自定义工作/休息时长
- 专注计时器
- 今日完成统计

### 待办事项
- CRUD 完整功能
- 优先级设置
- 截止日期
- 状态筛选

### 社区系统
- 发布帖子
- 点赞/评论
- 搜索用户
- 帖子列表

### 私信系统
- Socket.IO 实时聊天
- 会话列表
- 未读消息计数
- 打字状态提示

### 文件管理
- 文件上传
- 文件列表
- 文件删除

## 项目结构

```
berinnes/
├── backend/
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── controllers/     # 控制器
│   │   ├── middleware/     # 中间件
│   │   ├── models/         # 数据模型
│   │   ├── routes/        # 路由
│   │   ├── services/      # 服务层
│   │   ├── socket/       # Socket.IO处理
│   │   └── app.js       # 应用入口
│   ├── database/
│   │   └── schema.sql   # 数据库脚本
│   ├── uploads/         # 上传目录
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/   # 组件
│   │   ├── pages/       # 页面
│   │   ├── stores/      # Zustand状态
│   │   ├── services/    # API服务
│   │   └── App.jsx     # 应用入口
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── API.md              # API接口文档
└── README.md
```

## 本地运行

### 前置条件
- Node.js >= 16
- MySQL >= 8.0

### 1. 数据库配置

创建 MySQL 数据库并执行初始化脚本：

```bash
mysql -u root -p

# 在 MySQL 命令行中执行
CREATE DATABASE IF NOT EXISTS berennis_cafe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE berennis_cafe;

# 然后执行 backend/database/schema.sql 中的内容
```

### 2. 后端配置

```bash
cd backend

# 安装依赖
npm install

# 配置环境变量
# 编辑 .env 文件，设置数据库连接信息

# 启动服务
npm run dev
```

后端服务运行在 http://localhost:3001

### 3. 前端配置

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务运行在 http://localhost:3000

### 4. 访问应用

打开浏览器访问 http://localhost:3000

## 默认端口

| 服务 | 端口 |
|------|------|
| 前端 | 3000 |
| 后端 | 3001 |
| Socket.IO | 3001 |

## API 基础路径

- 开发环境: `/api` (通过 Vite 代理)
- 生产环境: `http://localhost:3001/api`

## 环境变量说明

### 后端 (.env)

```env
PORT=3001                    # 服务端口
DB_HOST=localhost            # 数据库地址
DB_PORT=3306                 # 数据库端口
DB_USER=root                 # 数据库用户名
DB_PASSWORD=your_password    # 数据库密码
DB_NAME=berennis_cafe        # 数据库名
JWT_SECRET=your_secret       # JWT密钥
JWT_EXPIRES_IN=7d           # Token过期时间
UPLOAD_PATH=./uploads       # 上传路径
```

## 常用命令

### 后端
```bash
cd backend
npm install        # 安装依赖
npm run dev        # 开发模式 (nodemon)
npm start          # 生产模式
```

### 前端
```bash
cd frontend
npm install        # 安装依赖
npm run dev        # 开发模式
npm run build      # 生产构建
npm run preview    # 预览构建
```

## 功能演示

1. **注册账号**: 访问 /register 创建新账号
2. **登录**: 使用邮箱密码登录
3. **番茄钟**: 在首页点击快速开始进入
4. **待办事项**: 创建和管理个人任务
5. **社区**: 浏览和发布帖子
6. **私信**: 与其他用户实时聊天

## 注意事项

1. 首次使用需要先配置 MySQL 数据库
2. 确保后端服务先启动，前端依赖后端API
3. Socket.IO 需要后端运行才能使用私信功能
4. OSS 相关配置可选，不影响基本功能

## 许可证

MIT License
