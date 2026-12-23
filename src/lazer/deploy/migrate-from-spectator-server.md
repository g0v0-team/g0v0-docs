# 从 Spectator Server 迁移

从 2026/10/10 起，g0v0! 正式启用了
[`g0v0.Server.Realtime`](https://github.com/g0v0-team/g0v0.Server.Realtime)
作为实时游戏服务器。原有的 Spectator Server 将不再使用，g0v0! 也不会再针对其进行更新。

V2 Realtime 除了实现了原有 Spectator server 的所有功能之外，还实现了 Python
部分原有的通知服务器和聊天接口，性能与原有实现相比有显著提升。

## 如果你仍然需要使用 Spectator server

只需向 `.env` 中添加这项配置，即可继续使用 Spectator server，无需对服务进行其他更改。

```dotenv
ENABLE_V2_IPC=false
```

如果你是使用 g0v0-server GitHub 仓库源代码部署的，还需要把相关的 Docker
Compose 文件和 NGINX 文件回滚到提交
[1daecd8](https://github.com/g0v0-team/g0v0-server/commit/1daecd8a46eec8682e9861bb146ad4672205e795)。

```bash
# 回滚 NGINX
git checkout 1daecd8 -- nginx/default.conf

# 回滚 Docker Compose 文件
git checkout 1daecd8 -- docker-compose.yml  # 普通
git checkout 1daecd8 -- docker-compose-osurx.yml  # RX
```

## 修改 `docker-compose.yml`

替换 `docker-compose.yml` 中的 Spectator server 服务部分，修改为以下配置：

```yml
realtime:
  image: ghcr.io/g0v0-team/g0v0.server.realtime:main
  environment:
    - ASPNETCORE_URLS=http://0.0.0.0:8080
  env_file:
    - .env
  depends_on:
    - app
    - mysql
    - redis
  restart: unless-stopped
  volumes:
    - ./v2-config:/app/config:ro
    - ./rulesets:/app/rulesets:ro

  # 如果你在 g0v0 中使用本地存储，启用这个。
  #   - ./storage:/app/storage
  networks:
    - osu-network
```

## 迁移配置

V2 系列采用了全新的配置格式。所有配置均采用 JSON 且分文件存储。v1 的 `.env`
需要迁移到 `v2-config` 目录下的相应 JSON 文件中。

你可以使用[在线转换器](config-converter.md)将 v1 配置项转换为 v2
形式。也可以参考[配置文档](https://github.com/g0v0-team/g0v0.Server.Realtime#configure-the-realtime-server)手动进行迁移。

## 修改服务器版本

随着这次更改，我们引入了服务器版本机制。服务器首次启动会在 `config/server-ver`
存入初始版本号（`0.1.0`）。你需要将此版本号修改为 `0.2.0` 来确保你完成了此次迁移。
