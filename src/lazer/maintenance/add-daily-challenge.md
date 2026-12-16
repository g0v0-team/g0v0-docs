---
---

# 添加每日挑战 (Daily Challenge)

可以通过脚本工具或直接操作 Redis 数据库来为服务器添加每日挑战。

## 通过工具添加

确保已经配置好项目环境变量（`.env`），然后运行以下 python 脚本：

```sh
python tools/add_daily_challenge.py
```

:::tip 提示

如果你使用 Docker 部署 g0v0，请使用以下命令运行脚本：

```sh
docker exec -it g0v0-server uv run --no-sync python tools/add_daily_challenge.py
```

:::

脚本运行后，根据终端提示输入相应内容即可完成添加。

## 手动添加

你可以使用 `redis-cli`
或其他 Redis 管理工具连接到 Redis 数据库，通过设置 Hash 来添加每日挑战。

你需要设置如下 HashMap 结构：

```redis
HSET daily_challenge:%Y-%m-%d beatmap <谱面id>
HSET daily_challenge:%Y-%m-%d ruleset_id <游戏模式>
HSET daily_challenge:%Y-%m-%d required_mods [额外必需mod，可选，默认为空]
HSET daily_challenge:%Y-%m-%d allowed_mods [额外Freemod，可选，默认为全部（满足 `required_mods` 要求）]
```

### 参数说明

- `%Y-%m-%d` 为每日挑战应用的日期。例如 `2025-08-10`。
- `beatmap`：谱面 ID。
- `ruleset_id`：游戏模式 ID。
- `required_mods`：额外必需 mod。
- `allowed_mods`：额外 Freemod。

## 使用 Auto Daily Challenge 插件

你可以安装官方插件
[Auto Daily Challenge](https://github.com/g0v0-team/g0v0-plugins/tree/main/auto_dailychallenge)
插件来自动填充每日挑战。这个插件会根据
[上游 Bancho 的难度规则](https://osu.ppy.sh/wiki/zh/Gameplay/Daily_challenge#beatmap-difficulty-range)自动从数据库选择上架谱面，并且每天更新一次。

## 生效

每日挑战由内置调度任务处理：

- 每天 UTC 00:01 的 `daily_challenge_create` 任务读取当天
  `daily_challenge:%Y-%m-%d`
  的 Redis 数据，由 BanchoBot 创建对应分类的多人房间；当天房间已存在时跳过，缺少必要数据或创建失败时会在 5 分钟后重试。
- 服务启动时也会执行一次
  `daily_challenge_job`，因此重启服务器同样会应用当天的每日挑战。
- UTC 00:01 的 `daily_challenge_last_top`
  任务结算前一天的挑战结果，更新前 10%/50% 名次计数与每日/每周连续参与统计。

手动向 Redis 写入或通过脚本添加后，无需重启客户端；等待任务执行或重启服务器即可生效。
