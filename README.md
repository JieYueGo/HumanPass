# 人机验证 · 静默通行

基于浏览器的轻量级人机验证方案，无需后端服务，通过令牌机制实现跨页面验证。

注意：仅仅为演示和创意项目，实际部署请使用专业的人机验证服务商！

## 项目结构

```
├── 人机验证.html          # 验证中心页面
├── verify-redirect.js     # 源网站引用的守卫脚本
├── index.html             # 演示站点（受保护页面示例）
├── package.json           # npm 配置（开发服务器）
├── .gitignore
└── README.md
```

## 快速开始

```bash
# 启动开发服务器
npm run dev
```

访问 `http://localhost:8080` — 演示站点，会触发跳转到验证页。
访问 `http://localhost:8080/人机验证.html` — 直接使用验证中心。

## 使用方式

### 源网站引入守卫脚本

在需要保护页面的 `<head>` 中添加：

```html
<script src="/verify-redirect.js" data-page="/人机验证.html"></script>
```

三种配置方式（优先级递增）：

| 方式 | 示例 |
|------|------|
| 默认（同目录） | `src="/verify-redirect.js"` |
| `data-page` 属性 | `data-page="/path/to/人机验证.html"` |
| 全局变量 `__VERIFY_PAGE` | `<script>window.__VERIFY_PAGE='/path/to/人机验证.html'</script>` |

**注意**：守卫脚本需放在 `<head>` 顶部，确保在页面渲染前执行。

### 验证流程

1. **用户访问源站** → 自动跳转到验证中心页面
2. **验证中心** 生成一次性令牌，自动将验证链接复制到剪贴板
3. 用户按 `Win+R` → 粘贴 → 回车，在浏览器中打开该链接
4. 新标签页校验令牌，原标签页检测到验证成功后自动跳转回源站
5. **每次刷新源站** 都会重新要求验证

### 独立使用验证中心

直接访问 `人机验证.html`：复制验证链接 → 新标签页打开 → 完成验证。

## 技术原理

- **令牌机制**：验证页生成随机令牌，通过 `localStorage` 在同源页面间共享
- **跨站跳转**：`verify-redirect.js` 使用 `sessionStorage` 暂存令牌，验证后携带令牌跳转回源站，校验通过后清理 URL
- **每次刷新重新验证**：
  - 源站：`verify-redirect.js` 通过 `history.replaceState` 清除 URL 中的验证参数，刷新后重新跳转
  - 验证页：每次加载清除 `localStorage` 中的验证标记，强制重新走完整流程
- **加密随机数**：使用 `crypto.getRandomValues` 生成 128 位随机令牌
- **自动降级**：`sessionStorage` 不可用时跳过拦截，源站正常访问

## 安全说明

- 令牌为一次性使用，验证后立即从 `localStorage` 清除
- 验证状态不跨页面持久化，刷新后必须重新验证
- 验证链接需用户手动在终端执行（`Win+R`），一般自动化脚本无法直接触发
