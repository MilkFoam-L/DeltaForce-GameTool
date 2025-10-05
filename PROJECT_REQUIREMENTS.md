# 哈基米音乐播放网站 - 项目需求文档

## 📋 项目概述

**项目名称**: 哈基米音乐播放网站
**项目定位**: 专注于哈基米热门梗音乐的在线播放平台
**目标用户**: 哈基米音乐爱好者，预期并发100人
**开发策略**: MVP优先，迭代增强

---

## 🎯 核心功能规划

### Phase 1: MVP核心功能（优先级：🔴 高）

#### 1.1 音乐播放系统
- **基础播放控制**
  - 播放/暂停/停止
  - 进度条拖拽和显示
  - 音量控制/静音切换
  - 当前播放时间/总时长显示

- **播放模式**
  - 顺序播放
  - 单曲循环
  - 列表循环
  - 随机播放

- **播放队列管理**
  - 当前播放列表展示
  - 添加到播放队列
  - 从队列移除
  - 队列顺序调整

#### 1.2 音乐库管理
- **固定曲库（预导入50首）**
  - 音乐基本信息：标题、艺术家、时长、封面
  - 音乐分类/标签系统
  - 简单列表展示（网格/列表视图切换）

- **音乐搜索与筛选**
  - 标题/艺术家搜索
  - 按分类筛选
  - 按播放次数排序

#### 1.3 响应式前端界面
- **桌面端设计** (>1024px)
  - 侧边栏导航 + 主内容区 + 播放器底栏
  - 音乐列表卡片展示

- **移动端适配** (<768px)
  - 底部导航栏
  - 可展开的播放器界面
  - 触摸手势支持（滑动切歌）

---

### Phase 2: 用户系统与互动（优先级：🟡 中）

#### 2.1 用户认证系统
- **注册/登录**
  - 邮箱/用户名 + 密码注册
  - JWT Token认证
  - 记住登录状态（7天有效期）

- **用户个人中心**
  - 个人资料编辑（头像、昵称、签名）
  - 收藏音乐列表
  - 播放历史记录

#### 2.2 社交互动功能
- **评论系统**
  - 音乐详情页评论
  - 评论点赞/回复
  - 评论审核机制（管理员）

- **弹幕功能**（可选）
  - 实时弹幕播放
  - 弹幕发送（需登录）
  - 弹幕开关/透明度调节

- **统计与排行**
  - 播放次数统计
  - 日/周/月热门排行榜
  - 最新添加音乐

#### 2.3 分享功能
- **社交分享**
  - 生成分享链接（带封面预览）
  - 支持微信/QQ/微博分享
  - 复制链接到剪贴板

---

### Phase 3: 内容管理与审核（优先级：🟡 中）

#### 3.1 音乐上传系统
- **用户上传功能**
  - 支持MP3格式（<10MB）
  - 上传进度条显示
  - 基本信息填写（标题、艺术家、分类）
  - 可选封面上传

- **审核工作流**
  - 上传音乐进入待审核队列
  - 管理员审核界面（播放试听、批准/拒绝）
  - 审核结果通知用户
  - 拒绝原因说明

#### 3.2 管理员后台
- **音乐管理**
  - 批量导入/删除音乐
  - 编辑音乐信息
  - 音乐分类管理

- **用户管理**
  - 用户列表查看
  - 账号封禁/解封
  - 用户行为日志

---

## 🏗️ 技术架构设计

### 后端技术栈

#### 核心框架
- **Ktor 2.x** (Kotlin)
  - Netty引擎（高性能异步）
  - 协程支持（并发处理）

#### 数据库方案
**推荐：PostgreSQL**（理由如下）
- SQLite限制：
  - 并发写入性能弱（100人同时操作可能瓶颈）
  - 缺少用户权限管理
  - 备份恢复不便

- PostgreSQL优势：
  - 支持100+并发连接
  - JSONB字段存储音乐元数据（灵活）
  - 全文搜索功能（中文分词需配置）
  - 云服务器部署标准

**数据库表结构设计**：
```sql
-- 音乐表
CREATE TABLE music (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    artist VARCHAR(255),
    duration INTEGER, -- 秒
    file_path VARCHAR(500) NOT NULL,
    cover_url VARCHAR(500),
    lyrics TEXT, -- 歌词（可选）
    category VARCHAR(50),
    upload_user_id INTEGER, -- 上传者ID（可空表示预导入）
    status VARCHAR(20) DEFAULT 'approved', -- approved/pending/rejected
    play_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户表
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    nickname VARCHAR(100),
    bio TEXT,
    role VARCHAR(20) DEFAULT 'user', -- user/admin
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 收藏表
CREATE TABLE favorites (
    user_id INTEGER REFERENCES users(id),
    music_id INTEGER REFERENCES music(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, music_id)
);

-- 播放历史表
CREATE TABLE play_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    music_id INTEGER REFERENCES music(id),
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 评论表
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    music_id INTEGER REFERENCES music(id),
    user_id INTEGER REFERENCES users(id),
    content TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    parent_id INTEGER, -- 回复功能
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 弹幕表（可选）
CREATE TABLE danmaku (
    id SERIAL PRIMARY KEY,
    music_id INTEGER REFERENCES music(id),
    user_id INTEGER REFERENCES users(id),
    content VARCHAR(100) NOT NULL,
    time_offset FLOAT, -- 弹幕出现时间（秒）
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### REST API设计
**核心端点规划**：

```
【音乐相关】
GET    /api/music                 # 获取音乐列表（分页、搜索、排序）
GET    /api/music/{id}            # 获取音乐详情
GET    /api/music/{id}/stream     # 流式传输音乐文件
POST   /api/music/upload          # 上传音乐（需认证）
PUT    /api/music/{id}/play       # 增加播放次数
GET    /api/music/hot             # 热门排行榜

【用户相关】
POST   /api/auth/register         # 用户注册
POST   /api/auth/login            # 用户登录
GET    /api/users/me              # 获取当前用户信息
PUT    /api/users/me              # 更新用户信息
GET    /api/users/favorites       # 获取收藏列表
POST   /api/users/favorites       # 添加收藏
DELETE /api/users/favorites/{id}  # 取消收藏

【互动相关】
GET    /api/music/{id}/comments   # 获取音乐评论
POST   /api/music/{id}/comments   # 发表评论
POST   /api/comments/{id}/like    # 点赞评论
GET    /api/music/{id}/danmaku    # 获取弹幕列表
POST   /api/music/{id}/danmaku    # 发送弹幕

【管理员相关】
GET    /api/admin/music/pending   # 待审核音乐列表
PUT    /api/admin/music/{id}/approve  # 批准音乐
PUT    /api/admin/music/{id}/reject   # 拒绝音乐
```

#### 认证方案
- **JWT Token**
  - Access Token: 15分钟有效期
  - Refresh Token: 7天有效期
  - Token存储：HttpOnly Cookie（防XSS）

#### 文件存储策略
**本地存储 + CDN加速**
```
/storage
  /music          # 音乐文件（MP3）
  /covers         # 封面图片
  /avatars        # 用户头像
```

- **流式传输实现**：
  - HTTP Range请求支持（断点续传）
  - Ktor `respondFile` + `Content-Range` header
  - 分块传输（避免大文件一次性加载）

- **CDN集成**（推荐方案）：
  - 阿里云OSS/腾讯云COS对象存储
  - 仅静态资源（音乐、封面）走CDN
  - Ktor上传后自动同步到OSS
  - 返回CDN加速URL给前端

---

### 前端技术栈

#### 框架选择建议
**推荐：Vue 3 + Composition API**（理由）
- 对比React优势：
  - 更轻量（核心体积小40%）
  - 响应式系统更适合音频状态管理
  - 学习曲线平缓（如果团队熟悉React则选React）

- Vue生态组件：
  - **Vite**: 开发构建工具（极速HMR）
  - **Vue Router**: 路由管理
  - **Pinia**: 状态管理（音乐播放状态）
  - **Element Plus** / **Ant Design Vue**: UI组件库
  - **VueUse**: 工具函数库（音频控制hooks）

#### 音频播放器方案
**推荐：Howler.js**（优于原生Audio API）
- 特性优势：
  - 跨浏览器兼容性（自动降级）
  - 音频缓存管理
  - 多音频实例控制
  - 音频淡入淡出效果
  - 播放位置精确控制

- 使用示例：
```javascript
import { Howl } from 'howler';

const sound = new Howl({
  src: ['/api/music/1/stream'],
  html5: true, // 启用流式传输
  onload: () => console.log('加载完成'),
  onplay: () => updatePlayState(),
  onend: () => playNext()
});

sound.play(); // 播放
sound.seek(30); // 跳转到30秒
```

#### 响应式设计方案
**Tailwind CSS + Breakpoint Strategy**
```css
/* 断点定义 */
mobile:   < 768px   (手机)
tablet:   768-1024px (平板)
desktop:  > 1024px  (桌面)

/* 布局策略 */
mobile:  底部导航 + 全屏播放器
tablet:  侧边栏收起 + 播放器底栏
desktop: 侧边栏展开 + 播放器底栏
```

#### 核心页面结构
```
/                 # 首页（音乐列表 + 推荐）
/player           # 全屏播放器（移动端）
/search           # 搜索结果页
/music/:id        # 音乐详情页（评论、弹幕）
/playlist         # 我的播放列表
/favorites        # 我的收藏
/upload           # 音乐上传
/login            # 登录/注册
/profile          # 个人中心
/admin            # 管理员后台（权限限制）
```

---

## 🚀 开发路线图

### Sprint 1: 基础架构搭建（1-2周）
- [ ] **后端初始化**
  - Ktor项目创建 + 基础配置
  - PostgreSQL数据库安装 + 表结构创建
  - JWT认证中间件实现
  - 基础CRUD API（音乐列表/详情）

- [ ] **前端初始化**
  - Vue3 + Vite项目创建
  - 路由和状态管理配置
  - UI组件库集成
  - API请求封装（Axios）

- [ ] **音频播放核心**
  - Howler.js集成
  - 播放器状态管理（Pinia Store）
  - 基础播放控制UI
  - 流式传输测试

- [ ] **部署准备**
  - Docker容器化配置
  - 云服务器环境准备
  - 域名解析 + SSL证书配置

---

### Sprint 2: MVP核心功能（2-3周）
- [ ] **音乐库功能**
  - 50首音乐预导入脚本
  - 音乐列表展示（分页）
  - 搜索与筛选功能
  - 播放次数统计

- [ ] **完整播放器**
  - 播放队列管理
  - 播放模式切换（顺序/循环/随机）
  - 进度条拖拽
  - 音量控制
  - 封面和歌词展示

- [ ] **响应式界面**
  - 桌面端布局完成
  - 移动端适配
  - 触摸手势支持
  - 全屏播放器（移动端）

- [ ] **CDN集成**
  - OSS对象存储配置
  - 音乐文件CDN加速
  - 静态资源优化

---

### Sprint 3: 用户系统（1-2周）
- [ ] **认证功能**
  - 注册/登录API
  - Token刷新机制
  - 前端登录状态管理

- [ ] **用户功能**
  - 个人中心页面
  - 收藏功能（前后端）
  - 播放历史记录
  - 个人资料编辑

---

### Sprint 4: 社交互动（1-2周）
- [ ] **评论系统**
  - 评论API + 前端组件
  - 点赞功能
  - 评论回复

- [ ] **统计与排行**
  - 热门排行榜API
  - 播放统计展示

- [ ] **分享功能**
  - 分享链接生成
  - Open Graph元标签
  - 社交平台集成

---

### Sprint 5: 内容管理（1-2周）
- [ ] **音乐上传**
  - 上传API（文件校验）
  - 上传界面（进度条）
  - 审核队列系统

- [ ] **管理员后台**
  - 审核界面
  - 音乐管理功能
  - 用户管理功能

---

### Sprint 6: 优化与上线（1周）
- [ ] **性能优化**
  - 图片懒加载
  - 音频预加载策略
  - 前端代码分割

- [ ] **测试与修复**
  - 跨浏览器测试
  - 移动端设备测试
  - Bug修复

- [ ] **正式上线**
  - 生产环境部署
  - 监控和日志配置
  - 备份策略

---

## 🛡️ 安全与性能考虑

### 安全措施
- **API安全**
  - CORS配置（限制来源）
  - Rate Limiting（防刷接口）
  - SQL注入防护（Exposed ORM参数化查询）
  - XSS防护（前端输入过滤）

- **文件上传安全**
  - 文件类型白名单（仅MP3）
  - 文件大小限制（10MB）
  - 文件内容校验（MIME类型检查）
  - 病毒扫描（可选）

- **认证安全**
  - 密码BCrypt加密（至少10轮）
  - Token签名验证
  - HttpOnly + Secure Cookie
  - 登录失败次数限制

### 性能优化策略
- **数据库优化**
  - 索引创建（title, artist, play_count, created_at）
  - 查询缓存（Redis可选）
  - 连接池配置（HikariCP）

- **文件传输优化**
  - HTTP/2支持
  - Gzip压缩（API响应）
  - CDN缓存策略（音乐文件永久缓存）
  - 浏览器缓存控制（Cache-Control头）

- **前端优化**
  - 代码分割（路由懒加载）
  - 图片压缩（WebP格式）
  - 虚拟滚动（长列表）
  - Service Worker（PWA离线支持，可选）

---

## 📊 预期技术指标

| 指标 | 目标值 | 备注 |
|------|--------|------|
| 并发用户 | 100人 | PostgreSQL + Ktor足够 |
| API响应时间 | <200ms | 列表查询优化索引 |
| 音频加载时间 | <2s | CDN加速 + Range请求 |
| 页面首屏加载 | <1.5s | 代码分割 + Gzip |
| 数据库连接池 | 20连接 | HikariCP配置 |
| 音乐文件大小 | <10MB | MP3标准音质 |

---

## 🔧 开发工具与环境

### 后端开发
- **IDE**: IntelliJ IDEA Ultimate
- **语言**: Kotlin 1.9+
- **构建工具**: Gradle 8.x
- **测试框架**: Ktor Test + JUnit 5
- **API文档**: Swagger/OpenAPI

### 前端开发
- **IDE**: VS Code + Volar插件
- **语言**: TypeScript
- **包管理**: pnpm（更快）
- **测试框架**: Vitest + Playwright
- **代码规范**: ESLint + Prettier

### 部署环境
- **服务器**: 云服务器（阿里云/腾讯云）
  - 配置建议：2核4GB内存（起步）
- **操作系统**: Ubuntu 22.04 LTS
- **容器化**: Docker + Docker Compose
- **反向代理**: Nginx
- **HTTPS**: Let's Encrypt免费证书
- **监控**: 日志收集（可选ELK）

---

## 📝 下一步行动

### 立即开始
1. **创建项目仓库**（Git初始化）
2. **环境准备**
   - 安装PostgreSQL
   - 创建数据库和用户
   - 准备50首音乐文件和封面图片

3. **后端脚手架**
   ```bash
   # 使用Ktor项目生成器
   # 选择：Netty引擎 + Content Negotiation + CORS + JWT
   ```

4. **前端脚手架**
   ```bash
   pnpm create vite hajimi-music-frontend --template vue-ts
   cd hajimi-music-frontend
   pnpm install
   ```

### 技术预研建议
- [ ] Ktor音频流式传输示例代码
- [ ] Howler.js播放器封装
- [ ] PostgreSQL全文搜索中文配置
- [ ] OSS对象存储SDK集成测试

---

## 🎨 UI/UX设计参考

### 设计风格建议
- **色彩主题**: 渐变紫色系（哈基米热梗风格）
- **参考网站**:
  - 网易云音乐（播放器交互）
  - Spotify（列表展示）
  - SoundCloud（波形可视化，可选）

### 关键交互设计
- **播放器底栏**
  - 左侧：封面 + 歌曲信息
  - 中间：播放控制 + 进度条
  - 右侧：音量控制 + 播放列表按钮

- **移动端手势**
  - 左右滑动：切换歌曲
  - 上滑：展开完整播放器
  - 下滑：收起播放器

---

## 📞 联系与支持

如需进一步讨论技术细节或遇到问题，可以随时询问：
- 数据库表结构优化
- Ktor具体代码实现
- Vue组件开发示例
- 部署配置详细步骤
- 性能优化方案

**项目预计总开发时间**: 8-12周（根据团队规模和经验调整）

---

*文档版本: v1.0*
*最后更新: 2025-10-04*
