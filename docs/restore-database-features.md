# 恢复数据库功能

当前项目按“先上线落地页”的方式配置。数据库驱动的 SaaS 功能仍然保留在代码里，但默认通过下面的开关隐藏：

```env
VITE_ENABLE_DATABASE_FEATURES=false
```

只有在数据库 schema、认证数据和 RBAC 初始数据准备好之后，才建议把它设为 `true`。

## 开关会恢复什么

`VITE_ENABLE_DATABASE_FEATURES=true` 会恢复这些可能读取或写入数据库的 UI 路径：

- 登录、注册、找回密码等认证页面，以及依赖 session 的 header 操作
- `/settings` 用户面板
- `/admin` 管理后台
- 定价页里的 checkout UI 和支付流程
- support widget 和工单
- Google One Tap，以及从数据库配置读取的统计设置
- `sitemap.xml` 里来自数据库的文章

API routes 和模块没有被删除。这个开关只是在项目作为落地页运行时，阻止公开 UI 挂载这些功能。

## 本地 SQLite 恢复

本地开发通常使用这个流程。

1. 创建本地环境文件：

```bash
cp .env.example .env.development
```

2. 设置数据库和功能开关：

```env
DATABASE_PROVIDER=sqlite
DATABASE_URL=file:data/local.db
AUTH_SECRET=<generate-with-openssl-rand-base64-32>
VITE_ENABLE_DATABASE_FEATURES=true
```

3. 初始化 schema 和 RBAC：

```bash
pnpm install
pnpm db:setup
pnpm db:push
pnpm rbac:init --admin-email=admin@example.com --admin-password=change-me
pnpm dev
```

4. 打开页面：

```text
http://localhost:3000/sign-in
http://localhost:3000/admin
http://localhost:3000/settings
```

如果 `3000` 端口被占用，Vite 会在终端输出实际的本地地址。

## Cloudflare D1 恢复

部署到 Cloudflare Workers 时可以使用 D1。

1. 创建可用的 Wrangler 配置：

```bash
cp wrangler.example.jsonc wrangler.jsonc
npx wrangler d1 create band-name-db
```

2. 填写 `wrangler.jsonc`：

```jsonc
{
  "vars": {
    "DATABASE_PROVIDER": "d1",
    "VITE_ENABLE_DATABASE_FEATURES": "true",
    "VITE_APP_URL": "https://<your-domain>",
    "VITE_APP_NAME": "<your-app-name>"
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "band-name-db",
      "database_id": "<database_id_from_wrangler>",
      "migrations_dir": "drizzle"
    }
  ]
}
```

3. 生成并应用迁移：

```bash
DATABASE_PROVIDER=d1 pnpm db:setup
DATABASE_PROVIDER=d1 pnpm db:generate
npx wrangler d1 migrations apply band-name-db --remote
```

如果要本地预览 D1，改为应用到本地：

```bash
npx wrangler d1 migrations apply band-name-db --local
pnpm cf:build
pnpm wrangler dev --config .output/server/wrangler.json
```

4. 部署：

```bash
pnpm cf:build
pnpm cf:deploy
```

### D1 RBAC 初始化说明

当前 `pnpm rbac:init` 脚本会通过直接数据库 URL 连接 SQLite、Postgres、MySQL 或 Turso。它不会通过 Worker binding 连接 Cloudflare D1。

因此在 D1 生产环境里，你仍然需要一个初始化默认角色、权限和第一个管理员用户的路径。推荐做法：

- 如果希望 Codex 端到端处理 D1 设置，使用项目的 `deploy-cloudflare` 流程。
- 添加一个临时的一次性 Worker seed route 或脚本，执行一次后删除。
- 如果本地管理脚本必须直接访问数据库，可以改用 Postgres + Hyperdrive。

不要暴露永久、未鉴权的 seed endpoint。

## Postgres 或 MySQL 恢复

如果你想使用传统外部数据库，可以使用这个流程。

1. 设置环境变量：

```env
DATABASE_PROVIDER=postgresql
DATABASE_URL=postgresql://db-host:5432/dbname
AUTH_SECRET=<generate-with-openssl-rand-base64-32>
VITE_ENABLE_DATABASE_FEATURES=true
```

MySQL 配置如下：

```env
DATABASE_PROVIDER=mysql
DATABASE_URL=mysql://db-host:3306/dbname
```

2. 初始化：

```bash
pnpm db:setup
pnpm db:generate
pnpm db:migrate
pnpm rbac:init --admin-email=admin@example.com --admin-password=change-me
```

仅本地开发时，也可以使用 `pnpm db:push`。生产环境优先使用 `db:generate` 和 `db:migrate`。

## 验证清单

启用开关后执行：

```bash
pnpm build
pnpm cf:build
```

然后确认：

- `/sign-in` 能渲染真实认证表单
- `/settings` 会根据 session 重定向或加载
- `/admin` 需要管理员用户
- `/pricing` 会渲染套餐和 checkout 控件
- `/api/config/public` 返回成功的 JSON envelope
- `sitemap.xml` 仍然可以正常渲染

如果页面抛出数据库错误，先把 `VITE_ENABLE_DATABASE_FEATURES=false` 改回去，修复 schema、环境变量或 bindings 后再重新构建。

## 回滚到纯落地页模式

设置：

```env
VITE_ENABLE_DATABASE_FEATURES=false
```

重新构建并部署。落地页会继续可用，dashboard、auth、payment 等 UI 会回到隐藏占位状态。
