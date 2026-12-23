# Migrating from Spectator Server

Since 2026/10/10, g0v0 has officially enabled 
[`g0v0.Server.Realtime`](https://github.com/g0v0-team/g0v0.Server.Realtime) as
its real-time game server. The old Spectator server is no longer used, and g0v0!
won't make any update around it either.

Besides implementing everything the old Spectator server did, V2 Realtime also
implements the notification server and the chat API that used to be part of the
Python server, with its performance significantly better than the former implementation.

## If you still need to use Spectator server

Just add this line below to the `.env` file to keep using the spectator server.
No further changes to existing services are needed.

```dotenv
ENABLE_V2_IPC=false
```

If you deployed from the g0v0-server GitHub repository source code, you also
need to roll the related Docker Compose files and the NGINX file back to commit
[1daecd8](https://github.com/g0v0-team/g0v0-server/commit/1daecd8a46eec8682e9861bb146ad4672205e795).

```bash
# Roll back NGINX
git checkout 1daecd8 -- nginx/default.conf

# Roll back the Docker Compose files
git checkout 1daecd8 -- docker-compose.yml  # normal
git checkout 1daecd8 -- docker-compose-osurx.yml  # RX
```

## Modifying `docker-compose.yml`

Replace the Spectator server service configuration in `docker-compose.yml` with
the following:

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

  # Enable this if you use local storage in g0v0.
  #   - ./storage:/app/storage
  networks:
    - osu-network
```

## Migrating the configuration

The V2 series uses a brand-new configuration format. All configuration is stored
as JSON, split across several files. The v1 `.env` has to be migrated into the
corresponding JSON files under the `v2-config` directory.

You can use the [online converter](config-converter.md) to convert the v1 
configuration items into the v2 shapes. You can also refer to the
[configuration documentation](https://github.com/g0v0-team/g0v0.Server.Realtime#configure-the-realtime-server)
to migrate manually.

## Changing the server version

Along with this change we introduced a server version mechanism. On its first
start the server stores the initial version number (`0.1.0`) in
`config/server-ver`. You need to change this version number to `0.2.0` to
confirm that you have completed this migration.
