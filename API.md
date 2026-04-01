# Berennis Cafe API 文档

## 基础信息

- **Base URL**: `http://localhost:3001/api`
- **认证方式**: Bearer Token (JWT)
- **请求格式**: JSON
- **响应格式**: JSON

## 认证说明

除登录和注册外，所有接口都需要在请求头中携带 Token：

```
Authorization: Bearer <your_jwt_token>
```

## 通用响应格式

### 成功响应
```json
{
  "success": true,
  "data": { ... }
}
```

### 错误响应
```json
{
  "error": "错误信息"
}
```

---

## 认证接口

### 1. 用户注册

**POST** `/auth/register`

**请求体**:
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**响应**:
```json
{
  "user": {
    "id": 1,
    "username": "用户名",
    "email": "user@example.com",
    "avatar": "/uploads/default-avatar.png",
    "bio": null,
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_string"
}
```

---

### 2. 用户登录

**POST** `/auth/login`

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应**:
```json
{
  "user": {
    "id": 1,
    "username": "用户名",
    "email": "user@example.com",
    "avatar": "/uploads/default-avatar.png",
    "bio": null,
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_string"
}
```

---

### 3. 获取当前用户

**GET** `/auth/me`

**响应**:
```json
{
  "user": {
    "id": 1,
    "username": "用户名",
    "email": "user@example.com",
    "avatar": "/uploads/default-avatar.png",
    "bio": null,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 用户接口

### 4. 获取个人资料

**GET** `/users/profile`

**响应**:
```json
{
  "user": {
    "id": 1,
    "username": "用户名",
    "email": "user@example.com",
    "avatar": "/uploads/default-avatar.png",
    "bio": "个人简介",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 5. 更新个人资料

**PUT** `/users/profile`

**请求体**:
```json
{
  "username": "新用户名",
  "bio": "新的个人简介",
  "avatar": "/uploads/avatar.png"
}
```

**响应**:
```json
{
  "user": {
    "id": 1,
    "username": "新用户名",
    "email": "user@example.com",
    "avatar": "/uploads/avatar.png",
    "bio": "新的个人简介",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 6. 搜索用户

**GET** `/users/search?keyword=<关键词>`

**响应**:
```json
{
  "users": [
    {
      "id": 2,
      "username": "用户2",
      "avatar": "/uploads/default-avatar.png",
      "bio": "用户简介"
    }
  ]
}
```

---

### 7. 获取指定用户

**GET** `/users/:id`

**响应**:
```json
{
  "user": {
    "id": 1,
    "username": "用户名",
    "avatar": "/uploads/default-avatar.png",
    "bio": "个人简介",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 帖子接口

### 8. 创建帖子

**POST** `/posts`

**请求体**:
```json
{
  "title": "帖子标题",
  "content": "帖子内容",
  "image": "https://example.com/image.jpg"
}
```

**响应**:
```json
{
  "post": {
    "id": 1,
    "user_id": 1,
    "title": "帖子标题",
    "content": "帖子内容",
    "image": "https://example.com/image.jpg",
    "likes_count": 0,
    "comments_count": 0,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 9. 获取帖子列表

**GET** `/posts?page=1&limit=10`

**响应**:
```json
{
  "posts": [
    {
      "id": 1,
      "user_id": 1,
      "username": "发帖用户",
      "avatar": "/uploads/avatar.png",
      "title": "帖子标题",
      "content": "帖子内容",
      "image": null,
      "likes_count": 5,
      "comments_count": 2,
      "is_liked": false,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### 10. 获取单个帖子

**GET** `/posts/:id`

**响应**:
```json
{
  "post": {
    "id": 1,
    "user_id": 1,
    "username": "发帖用户",
    "avatar": "/uploads/avatar.png",
    "title": "帖子标题",
    "content": "帖子内容",
    "image": null,
    "likes_count": 5,
    "comments_count": 2,
    "is_liked": true,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 11. 更新帖子

**PUT** `/posts/:id`

**请求体**:
```json
{
  "title": "新标题",
  "content": "新内容"
}
```

**响应**:
```json
{
  "post": { ... }
}
```

---

### 12. 删除帖子

**DELETE** `/posts/:id`

**响应**:
```json
{
  "message": "帖子已删除"
}
```

---

### 13. 点赞/取消点赞

**POST** `/posts/:id/like`

**响应**:
```json
{
  "isLiked": true
}
```

---

## 评论接口

### 14. 获取帖子评论

**GET** `/posts/:postId/comments`

**响应**:
```json
{
  "comments": [
    {
      "id": 1,
      "post_id": 1,
      "user_id": 2,
      "username": "评论用户",
      "avatar": "/uploads/avatar.png",
      "content": "评论内容",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### 15. 添加评论

**POST** `/posts/:postId/comments`

**请求体**:
```json
{
  "content": "评论内容"
}
```

**响应**:
```json
{
  "comment": {
    "id": 1,
    "post_id": 1,
    "user_id": 1,
    "username": "评论用户",
    "avatar": "/uploads/avatar.png",
    "content": "评论内容",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 16. 更新评论

**PUT** `/posts/comments/:commentId`

**请求体**:
```json
{
  "content": "新的评论内容"
}
```

---

### 17. 删除评论

**DELETE** `/posts/comments/:commentId`

**响应**:
```json
{
  "message": "评论已删除"
}
```

---

## 待办事项接口

### 18. 创建待办

**POST** `/todos`

**请求体**:
```json
{
  "title": "待办标题",
  "description": "待办描述",
  "priority": "medium",
  "due_date": "2024-12-31"
}
```

> priority: `low` | `medium` | `high`

**响应**:
```json
{
  "todo": {
    "id": 1,
    "user_id": 1,
    "title": "待办标题",
    "description": "待办描述",
    "completed": false,
    "priority": "medium",
    "due_date": "2024-12-31",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 19. 获取待办列表

**GET** `/todos?completed=false&priority=high`

**响应**:
```json
{
  "todos": [...]
}
```

---

### 20. 获取单个待办

**GET** `/todos/:id`

---

### 21. 更新待办

**PUT** `/todos/:id`

**请求体**:
```json
{
  "title": "新标题",
  "description": "新描述",
  "priority": "high",
  "due_date": "2025-01-01",
  "completed": true
}
```

---

### 22. 切换待办状态

**PATCH** `/todos/:id/toggle`

**响应**:
```json
{
  "todo": { ... }
}
```

---

### 23. 删除待办

**DELETE** `/todos/:id`

**响应**:
```json
{
  "message": "待办事项已删除"
}
```

---

## 私信接口

### 24. 发送私信

**POST** `/messages`

**请求体**:
```json
{
  "receiver_id": 2,
  "content": "私信内容"
}
```

---

### 25. 获取会话列表

**GET** `/messages/conversations`

**响应**:
```json
{
  "conversations": [
    {
      "id": 1,
      "sender_id": 1,
      "receiver_id": 2,
      "content": "最后一条消息",
      "read_status": false,
      "sender_username": "发送者",
      "receiver_username": "接收者",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### 26. 获取与某用户的对话

**GET** `/messages/conversation/:userId`

**响应**:
```json
{
  "messages": [...]
}
```

---

### 27. 标记消息为已读

**PATCH** `/messages/read/:senderId`

---

### 28. 获取未读消息数

**GET** `/messages/unread`

**响应**:
```json
{
  "unreadCount": 5
}
```

---

## 文件接口

### 29. 上传文件

**POST** `/files/upload`

**Form Data**:
```
file: <文件>
```

**响应**:
```json
{
  "file": {
    "id": 1,
    "user_id": 1,
    "filename": "uuid-filename.jpg",
    "original_name": "original-name.jpg",
    "file_path": "/uploads/uuid-filename.jpg",
    "file_size": 102400,
    "mime_type": "image/jpeg",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### 30. 获取用户文件列表

**GET** `/files`

**响应**:
```json
{
  "files": [...]
}
```

---

### 31. 删除文件

**DELETE** `/files/:id`

---

## Socket.IO 事件

### 连接

```javascript
const socket = io('http://localhost:3001', {
  auth: { token: 'jwt_token' }
});
```

### 发送私信

```javascript
socket.emit('private_message', {
  receiver_id: 2,
  content: '消息内容'
});
```

### 接收新消息

```javascript
socket.on('new_message', (data) => {
  console.log('收到新消息:', data.message);
});
```

### 标记已读

```javascript
socket.emit('mark_read', { sender_id: 2 });
```

### 打字状态

```javascript
// 开始打字
socket.emit('typing', { receiver_id: 2 });

// 停止打字
socket.emit('stop_typing', { receiver_id: 2 });

// 接收打字状态
socket.on('user_typing', (data) => {
  console.log(`用户 ${data.user_id} 正在打字:`, data.typing);
});
```

---

## 错误码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 / Token无效 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |
