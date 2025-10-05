# 🎵 哈基米音乐播放器

基于 APlayer 和 MetingJS 的网易云音乐播放器，支持双音源切换。

## ✨ 功能特性

- 🎨 **精美UI设计** - 渐变紫色主题，居中响应式布局
- 🔄 **双音源切换** - 一键切换网易云音源和哈基米音源
- 📱 **移动端适配** - 完美支持手机、平板和桌面设备
- ⌨️ **快捷键支持** - 按 `1` 切换网易云，按 `2` 切换哈基米
- 🎵 **完整播放功能** - 播放列表、循环模式、音量控制等

## 📦 技术栈

- [APlayer](https://github.com/DIYgod/APlayer) - 精美的HTML5音乐播放器
- [MetingJS](https://github.com/metowolf/MetingJS) - 网易云音乐API解析
- 纯 HTML + CSS + JavaScript（无需构建工具）

## 🚀 快速开始

### 1. 本地运行

直接在浏览器中打开 `index.html` 文件即可：

```bash
# 使用 Live Server（推荐）
npx live-server frontend/

# 或使用 Python 简易服务器
cd frontend
python -m http.server 8000
# 访问 http://localhost:8000
```

### 2. 部署到服务器

将 `frontend` 目录下的所有文件上传到你的Web服务器即可。

**Nginx 配置示例：**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /path/to/hajimi-music/frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 📂 项目结构

```
frontend/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
└── js/
    └── app.js          # 播放器逻辑
```

## 🎮 使用说明

### 音源切换
- **方式1**: 点击顶部的 `网易云音源` 或 `哈基米音源` 按钮
- **方式2**: 使用键盘快捷键 `1` 或 `2`

### 播放列表
- **网易云音源**: [播放列表 2155687041](https://music.163.com/#/my/m/music/playlist?id=2155687041)
- **哈基米音源**: [播放列表 13866167529](https://music.163.com/#/playlist?id=13866167529)

### 播放器功能
- ▶️ **播放/暂停** - 点击播放按钮
- ⏭️ **切换歌曲** - 点击上一首/下一首按钮
- 🔀 **播放模式** - 支持顺序、循环、随机播放
- 📋 **播放列表** - 展开播放列表查看所有歌曲
- 🔊 **音量控制** - 拖动音量滑块

## 🔧 自定义配置

### 修改播放列表

编辑 `index.html` 中的 `meting-js` 标签：

```html
<meting-js
    server="netease"          <!-- 音乐平台 -->
    type="playlist"           <!-- 类型：playlist/album/song -->
    id="YOUR_PLAYLIST_ID"     <!-- 播放列表ID -->
    theme="#2196F3"          <!-- 主题色 -->
    ...>
</meting-js>
```

### 修改主题颜色

编辑 `css/style.css` 中的渐变色：

```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

### 添加更多音源

在 `index.html` 中添加新的播放器容器：

```html
<div id="custom-player" class="player-container">
    <meting-js
        server="netease"
        type="playlist"
        id="YOUR_NEW_PLAYLIST_ID"
        ...>
    </meting-js>
</div>
```

在 `js/app.js` 中添加切换逻辑。

## ⚙️ 高级配置

### MetingJS 参数说明

| 参数 | 说明 | 可选值 |
|------|------|--------|
| `server` | 音乐平台 | netease, tencent, kugou, xiami, baidu |
| `type` | 资源类型 | song, playlist, album, search, artist |
| `id` | 资源ID | 对应平台的ID |
| `autoplay` | 自动播放 | true, false |
| `theme` | 主题色 | 十六进制颜色代码 |
| `loop` | 循环模式 | all, one, none |
| `order` | 播放顺序 | list, random |
| `preload` | 预加载 | auto, metadata, none |
| `list-folded` | 列表折叠 | true, false |

### APlayer 配置

更多配置选项请参考 [APlayer 文档](https://aplayer.js.org/#/home)。

## 🐛 常见问题

### 播放器无法加载
- 检查网络连接（CDN资源是否可访问）
- 确认播放列表ID是否正确
- 查看浏览器控制台是否有错误信息

### 音乐无法播放
- 网易云音乐可能有版权限制
- 播放列表可能是私密的（需设置为公开）
- 部分音乐需要VIP权限

### 切换音源时播放器卡顿
- 这是正常现象，MetingJS需要加载新的播放列表
- 可以通过预加载优化（设置 `preload="auto"`）

## 📄 开源协议

本项目基于以下开源项目：
- [APlayer](https://github.com/DIYgod/APlayer) - MIT License
- [MetingJS](https://github.com/metowolf/MetingJS) - MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 支持

如有问题，请提交 [GitHub Issue](https://github.com/yourusername/hajimi-music/issues)。

---

**享受音乐，享受生活！** 🎵✨
