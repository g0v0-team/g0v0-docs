---
---

# 部署前端

g0v0 的前端网站可以独立于后端部署。部署任意前端前，请先确认 g0v0 后端已经可以正常从公网访问。

## 通用要求

无论你使用哪一种前端，通常都需要同时检查**服务器配置**和**前端配置**。

### 服务器配置

部署前端前，建议至少确认以下配置：

- `SERVER_URL`：后端 API 对外访问地址。
- `FRONTEND_URL`：前端站点地址。
- `CORS_URLS`：如果前端直接跨域请求 API，需要允许前端域名。
- `OSU_WEB_CLIENT_ID` 和
  `OSU_WEB_CLIENT_SECRET`：Web 前端登录只使用 OAuth，这组配置必须与前端保持一致。
- `ENABLE_TURNSTILE_VERIFICATION` 和
  `TURNSTILE_SECRET_KEY`：如果前端启用了 Cloudflare
  Turnstile，需要在后端一并配置。

关于这些配置的详细说明，请参考[配置](../reference/configurations.md)。如果你已经迁移到 v2 配置，对应项位于
`general.json` 的
`FrontendUrl`、`CORSAllowUrls`、`OsuWebClientId`、`OsuWebClientSecret`，以及
`verification.json` 的 `EnableTurnstileVerification`、`TurnstileSecretKey`，详见
[v2 配置](../reference/v2-configurations.md)。

如果你使用的是 AWS S3 或 Cloudflare
R2 存储，并且让前端直接访问头像、封面等静态资源，还需要在对象存储的 CORS 配置中允许前端域名。

### 前端配置

前端通常至少需要修改以下内容：

- API 地址
- 前端站点域名对应的部署平台设置
- 验证服务配置，例如 Turnstile Site Key
- 站点标题、图标、统计脚本等品牌信息

此外，如果你的前端仍使用客户端单页路由且部署平台不会自动处理路由回退，还需要额外配置 SPA 回退规则。使用下文介绍的 gusou-lazer-web（Next.js）时不需要单独配置 SPA 回退。

### 前端署名要求

只要你使用 g0v0-server 作为后端并部署前端，就应在前端页面中保留清晰可见的署名，例如页脚、关于页或源码仓库说明中至少包含：

```text
g0v0-team/g0v0-server - https://github.com/g0v0-team/g0v0-server
```

建议同时在前端仓库 README 或站点页脚中注明后端项目和开发者来源。

## [gusou-lazer-web](https://github.com/g0v0-team/gusou-lazer-web)

gusou-lazer-web 是面向 g0v0 server 的 **Next.js** Web 客户端。公开页面由 App
Router 按请求进行服务端渲染，并通过 `/en` 与 `/zh`
提供独立的可索引语言版本；部分复杂交互页面仍通过 React
Router 兼容层承载。它需要 Node.js 运行时，**不再是可以直接放到任意静态托管上的 Vite 静态站点**。

适合部署到 Vercel 等支持 Node.js/Next.js 的平台，也可以自行使用 Node.js 运行
`pnpm start` 并以 NGINX 等反向代理对外提供服务。

:::warning 注意

部署 gusou-lazer-web 时，不要只修改前端环境变量。如果你更改了域名、CORS、Web
OAuth Client 或 Turnstile，后端配置也要同步修改。

:::

### 修改前端配置

gusou-lazer-web 的网页登录与令牌刷新依赖 OAuth。必须修改后端的
`OSU_WEB_CLIENT_ID`
和 `OSU_WEB_CLIENT_SECRET`。

:::tip 提示

`OSU_WEB_CLIENT_ID` 可以保持默认值 `6`，也可以改成
**10 以内的整数**，以避免和用户自行新建的 OAuth 客户端冲突。g0v0 中用户新建的 OAuth 客户端 ID 从
`10` 开始分配。

:::

可以使用下面的方式生成一个新的 `OSU_WEB_CLIENT_SECRET`：

```sh
openssl rand -hex 40
```

`OSU_WEB_CLIENT_SECRET`
需要替换为上面生成的新密钥。修改后，前端和后端必须保持一致。

先将
[`g0v0-team/gusou-lazer-web`](https://github.com/g0v0-team/gusou-lazer-web)
fork 到你自己的 GitHub 账号，在你自己的 fork 中修改代码和配置。

在 `.env`（或 `.env.local`）中，至少需要确认以下内容：

```dotenv
NEXT_PUBLIC_API_BASE_URL=https://lazer-api.example.com
NEXT_PUBLIC_SITE_URL=https://osu.example.com
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
```

- `NEXT_PUBLIC_API_BASE_URL`：后端 API 基地址；未设置时回退到
  `https://lazer-api.g0v0.top`。
- `NEXT_PUBLIC_SITE_URL`：站点公开访问地址，用于 canonical、hreflang、Open
  Graph、robots 和 sitemap 的绝对 URL。
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`：Cloudflare
  Turnstile 站点 key；启用 Turnstile 时需与后端的 `TURNSTILE_SECRET_KEY` 配套。
- `BEATMAPSETS_SSR_ACCESS_TOKEN`（可选，仅服务端）：供服务端预取谱面集搜索结果时使用的访问令牌，**不要**以
  `NEXT_PUBLIC_`
  开头，以免进入浏览器包。未设置时会尝试匿名请求，遇到 401 时回退为匿名结果。

`NEXT_PUBLIC_` 前缀的环境变量会进入浏览器包，不要在其中放入任何密钥。

除环境变量外，以下文件也可能需要按你的环境修改：

| 文件                      | 说明                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/utils/api/config.ts` | 包含 `web_client_id` / `web_client_secret`（以及 `osu_client_id` / `osu_client_secret`）；修改后端的 `OSU_WEB_CLIENT_*` 或游戏 OAuth 客户端凭据时需同步修改。 |
| `src/app/manifest.ts`     | 修改 PWA 名称、描述、主题色和图标。                                                                                                                           |
| `public/`                 | 替换 logo、背景图、favicon 等静态资源。                                                                                                                       |
| `next.config.ts`          | 修改 Next.js 配置、重定向（例如 lazer 客户端打开 `/home/password-reset` 时重定向到 `/password-reset`）和图片配置。                                            |
| `vercel.json`             | 保留 Next.js 框架配置、跨域响应头以及旧域名到新域名的跳转；如果部署平台不支持 Vercel 配置，需要将相应规则迁移过去。                                           |

### 构建与本地运行前端

如果你需要本地验证，可以在你的 fork 仓库中安装依赖后执行：

```sh
corepack enable
pnpm install
pnpm build
pnpm start
```

`pnpm build` 会生成 `.next/` 构建产物，`pnpm start`
启动 Node.js 服务提供页面与 SSR。需要 Node.js 20 或更新版本。

### 部署到 Vercel 等平台

如果你要部署到 Vercel 这类原生支持 Next.js 的平台：

1. 在部署平台中导入你自己的 fork 仓库。
2. 分支使用你 fork 仓库中的 `main`。
3. 框架选择 Next.js（Vercel 会自动识别）；运行时选择 Node.js 20+。
4. 安装命令填写 `corepack enable && pnpm install --frozen-lockfile`。
5. 构建命令填写 `pnpm build`。
6. Vercel 会自动使用 `.next` 作为输出目录，并处理 SSR。
7. 在平台环境变量中添加
   `NEXT_PUBLIC_API_BASE_URL`、`NEXT_PUBLIC_SITE_URL`、`NEXT_PUBLIC_TURNSTILE_SITE_KEY`，以及可选的
   `BEATMAPSETS_SSR_ACCESS_TOKEN`。

如果你使用 Vercel，仓库中的 `vercel.json` 可以作为默认参考；其中还包含将旧域名
`lazer.g0v0.top`、`www.g0v0.top` 重定向到 `https://osu.g0v0.top` 的规则。

如果你自行托管（例如 VPS + NGINX），请在构建后运行 `pnpm start`
并将域名反向代理到监听的 Node.js 端口，而不是把 `.next/`
当作纯静态目录直接暴露。

gusou-lazer-web 由 Next.js App Router 与内置的 React
Router 兼容层共同处理路由，不需要像传统 SPA 那样在部署平台配置 `index.html`
回退重写。

推荐将 `NEXT_PUBLIC_API_BASE_URL` 设为后端对外 API 地址（例如
`https://lazer-api.example.com`），并在后端的 `CORS_URLS`（v2 为
`CORSAllowUrls`）中允许前端域名；同时将 `FRONTEND_URL`（v2 为
`FrontendUrl`）设为前端站点地址。

### 测试登录

部署完成后，访问前端的语言前缀登录页进行测试：

```text
https://your-frontend-domain.com/en/login
```

如果页面可以正常打开，并且能够完成登录，说明前端地址、后端 API 地址、OAuth 配置基本正确。

随后再参考[通过客户端连接到服务器](../../g0v0/login-from-client.md)：

- `Website Url` 填写前端地址
- `API Url` 填写后端 API 地址
