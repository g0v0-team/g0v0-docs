---
---

# Add Daily Challenge

You can add Daily Challenges to the server via script tools or by directly
manipulating the Redis database.

## Add via Tool

Ensure that the project environment variables (`.env`) are configured, then run
the following python script:

```sh
python tools/add_daily_challenge.py
```

:::tip Tip

If you deployed g0v0 using Docker, please use the following command to run the
script:

```sh
docker exec -it g0v0-server uv run --no-sync python tools/add_daily_challenge.py
```

:::

After running the script, follow the terminal prompts to input the corresponding
content to complete the addition.

## Manual Add

You can use `redis-cli` or other Redis management tools to connect to the Redis
database and add daily challenges by setting Hash.

You need to set the HashMap structure as follows:

```redis
HSET daily_challenge:%Y-%m-%d beatmap <beatmap_id>
HSET daily_challenge:%Y-%m-%d ruleset_id <gamemode_id>
HSET daily_challenge:%Y-%m-%d required_mods [additional required mods, optional, default empty]
HSET daily_challenge:%Y-%m-%d allowed_mods [additional Freemods, optional, default all (meeting `required_mods` requirements)]
```

### Parameter Description

- `%Y-%m-%d` is the date the daily challenge applies to. e.g. `2025-08-10`.
- `beatmap`: Beatmap ID.
- `ruleset_id`: Game Mode ID.
- `required_mods`: Additional required mods.
- `allowed_mods`: Additional Freemods.

## Use Auto Daily Challenge Plugin

You can install the official plugin
[Auto Daily Challenge](https://github.com/g0v0-team/g0v0-plugins/tree/main/auto_dailychallenge)
plugin to automatically populate daily challenges. This plugin will select
beatmaps from the database based on
[upstream Bancho's difficulty rules](https://osu.ppy.sh/wiki/zh/Gameplay/Daily_challenge#beatmap-difficulty-range)
and update them daily.

## Application

Daily challenges are handled by built-in scheduled tasks:

- The `daily_challenge_create` job at 00:01 UTC reads the current day's
  `daily_challenge:%Y-%m-%d` Redis data and creates the multiplayer room in the
  daily-challenge category hosted by BanchoBot. It skips when today's room
  already exists and retries after 5 minutes if data is missing or creation
  fails.
- `daily_challenge_job` also runs once on server startup, so restarting the
  server applies the current day's challenge as well.
- The `daily_challenge_last_top` job at 00:01 UTC settles the previous day's
  results and updates top 10%/50% placement counts and daily/weekly streak
  statistics.

After adding the Redis data manually or via the script, wait for the job to run
or restart the server for it to take effect.
