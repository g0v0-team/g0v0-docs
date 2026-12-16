# 内置事件

所有事件均继承自 `PluginEvent` 基类，可通过 `app.models.events`
导入，或从各自的子模块（如 `app.models.events.user`）导入。

## 基类

### PluginEvent

所有插件事件的基类，继承自 `pydantic.BaseModel`。

```python
from app.models.events import PluginEvent
```

---

## 用户事件

### UserRegisteredEvent

**触发条件**：用户注册账号时触发。

| 字段           | 类型  | 说明          |
| -------------- | ----- | ------------- |
| `user_id`      | `int` | 用户 ID       |
| `username`     | `str` | 用户名        |
| `country_code` | `str` | 国家/地区代码 |

---

### UserLoginEvent

**触发条件**：用户成功登录并创建登录会话后触发。

| 字段                  | 类型                              | 说明             |
| --------------------- | --------------------------------- | ---------------- |
| `user_id`             | `int`                             | 用户 ID          |
| `token_id`            | `int`                             | 令牌 ID          |
| `client_id`           | `int`                             | OAuth 客户端 ID  |
| `scopes`              | `list[str]`                       | 授权 scope 列表  |
| `ip_address`          | `str`                             | 登录 IP 地址     |
| `user_agent`          | `str \| None`                     | 用户代理         |
| `country_code`        | `str`                             | 国家/地区代码    |
| `trusted_device`      | `bool`                            | 是否为受信任设备 |
| `verification_method` | `Literal["totp", "mail"] \| None` | 二次验证方式     |
| `session_id`          | `int`                             | 登录会话 ID      |
| `session_verified`    | `bool`                            | 会话是否已验证   |

---

### UserRenamedEvent

**触发条件**：用户修改用户名时触发。

| 字段           | 类型  | 说明     |
| -------------- | ----- | -------- |
| `user_id`      | `int` | 用户 ID  |
| `old_username` | `str` | 旧用户名 |
| `new_username` | `str` | 新用户名 |

---

### UserPageUpdatedEvent

**触发条件**：用户更新个人主页内容时触发。

| 字段          | 类型  | 说明             |
| ------------- | ----- | ---------------- |
| `user_id`     | `int` | 用户 ID          |
| `raw_length`  | `int` | 原始内容长度     |
| `html_length` | `int` | 渲染后 HTML 长度 |

---

### UserPreferencesUpdatedEvent

**触发条件**：用户更新或清空偏好设置/个人资料字段时触发。

| 字段             | 类型                                      | 说明               |
| ---------------- | ----------------------------------------- | ------------------ |
| `user_id`        | `int`                                     | 用户 ID            |
| `action`         | `Literal["update", "overwrite", "clear"]` | 操作类型           |
| `updated_fields` | `list[str]`                               | 发生变化的字段列表 |

---

## 聊天事件

### MessageSentEvent

**触发条件**：用户在聊天中发送消息时触发。

| 字段              | 类型          | 说明            |
| ----------------- | ------------- | --------------- |
| `sender_id`       | `int`         | 发送者用户 ID   |
| `channel_id`      | `int`         | 频道 ID         |
| `message_content` | `str`         | 消息内容        |
| `timestamp`       | `datetime`    | 发送时间        |
| `type`            | `MessageType` | 消息类型        |
| `is_bot_command`  | `bool`        | 是否为 Bot 命令 |

---

### JoinChannelEvent

**触发条件**：用户加入聊天频道时触发。

| 字段         | 类型  | 说明    |
| ------------ | ----- | ------- |
| `user_id`    | `int` | 用户 ID |
| `channel_id` | `int` | 频道 ID |

---

### LeaveChannelEvent

**触发条件**：用户离开聊天频道时触发。

| 字段         | 类型  | 说明    |
| ------------ | ----- | ------- |
| `user_id`    | `int` | 用户 ID |
| `channel_id` | `int` | 频道 ID |

---

## 成绩事件

### ScoreCreatedEvent

**触发条件**：创建新成绩时触发。

| 字段             | 类型        | 说明       |
| ---------------- | ----------- | ---------- |
| `user_id`        | `int`       | 用户 ID    |
| `beatmap_id`     | `int`       | 谱面 ID    |
| `beatmap_hash`   | `str`       | 谱面哈希值 |
| `gamemode`       | `GameMode`  | 游戏模式   |
| `score_token`    | `int`       | 成绩 Token |
| `score_type`     | `ScoreType` | 成绩类型   |
| `client_version` | `str`       | 客户端版本 |

---

### SoloScoreCreatedEvent

**继承自**：`ScoreCreatedEvent`

**触发条件**：创建新的单人游戏成绩时触发。

| 字段         | 类型        | 说明                    |
| ------------ | ----------- | ----------------------- |
| `score_type` | `ScoreType` | 固定为 `ScoreType.SOLO` |

---

### MultiplayerScoreCreatedEvent

**继承自**：`ScoreCreatedEvent`

**触发条件**：创建新的多人游戏成绩时触发。

| 字段          | 类型        | 说明                           |
| ------------- | ----------- | ------------------------------ |
| `score_type`  | `ScoreType` | 固定为 `ScoreType.MULTIPLAYER` |
| `room_id`     | `int`       | 房间 ID                        |
| `playlist_id` | `int`       | 游玩列表 ID                    |

---

### ScoreSubmittedEvent

**触发条件**：成绩被提交处理时触发。

| 字段              | 类型                      | 说明     |
| ----------------- | ------------------------- | -------- |
| `user_id`         | `int`                     | 用户 ID  |
| `submission_info` | `SoloScoreSubmissionInfo` | 提交信息 |
| `score_type`      | `ScoreType`               | 成绩类型 |

---

### SoloScoreSubmittedEvent

**继承自**：`ScoreSubmittedEvent`

**触发条件**：单人游戏成绩被提交处理时触发。

| 字段         | 类型        | 说明                    |
| ------------ | ----------- | ----------------------- |
| `score_type` | `ScoreType` | 固定为 `ScoreType.SOLO` |

---

### MultiplayerScoreSubmittedEvent

**继承自**：`ScoreSubmittedEvent`

**触发条件**：多人游戏成绩被提交处理时触发。

| 字段          | 类型        | 说明                           |
| ------------- | ----------- | ------------------------------ |
| `score_type`  | `ScoreType` | 固定为 `ScoreType.MULTIPLAYER` |
| `room_id`     | `int`       | 房间 ID                        |
| `playlist_id` | `int`       | 游玩列表 ID                    |

---

### ScoreProcessedEvent

**触发条件**：成绩处理完成时触发。

| 字段       | 类型        | 说明     |
| ---------- | ----------- | -------- |
| `score`    | `ScoreData` | 成绩数据 |
| `score_id` | `int`       | 成绩 ID  |

---

### ScoreDeletedEvent

**触发条件**：成绩被删除时触发。

| 字段       | 类型        | 说明     |
| ---------- | ----------- | -------- |
| `score`    | `ScoreData` | 成绩数据 |
| `score_id` | `int`       | 成绩 ID  |

---

### ReplayUploadedEvent

**触发条件**：回放文件被上传时触发。

| 字段               | 类型    | 说明          |
| ------------------ | ------- | ------------- |
| `score_id`         | `int`   | 成绩 ID       |
| `uploader_user_id` | `int`   | 上传者用户 ID |
| `file_path`        | `str`   | 文件路径      |
| `replay_data`      | `bytes` | 回放数据      |

---

### ReplayDownloadedEvent

**触发条件**：回放文件被下载时触发。

| 字段                 | 类型          | 说明                  |
| -------------------- | ------------- | --------------------- |
| `score_id`           | `int`         | 成绩 ID               |
| `owner_user_id`      | `int`         | 回放所有者用户 ID     |
| `downloader_user_id` | `int \| None` | 下载者用户 ID（可选） |

---

## 谱面获取事件

### FetchingBeatmapRawEvent

**触发条件**：开始获取原始谱面内容（.osu 文件）时触发。

| 字段         | 类型  | 说明    |
| ------------ | ----- | ------- |
| `beatmap_id` | `int` | 谱面 ID |

---

### BeatmapRawFetchedEvent

**触发条件**：成功获取原始谱面内容后触发。

| 字段          | 类型  | 说明         |
| ------------- | ----- | ------------ |
| `beatmap_id`  | `int` | 谱面 ID      |
| `beatmap_raw` | `str` | 原始谱面内容 |

---

### FetchingBeatmapEvent

**触发条件**：开始从 API 获取谱面数据时触发。

| 字段               | 类型          | 说明               |
| ------------------ | ------------- | ------------------ |
| `beatmap_id`       | `int \| None` | 谱面 ID（可选）    |
| `beatmap_checksum` | `str \| None` | 谱面校验和（可选） |

---

### BeatmapFetchedEvent

**触发条件**：成功从 API 获取谱面数据后触发。

| 字段           | 类型   | 说明     |
| -------------- | ------ | -------- |
| `beatmap_id`   | `int`  | 谱面 ID  |
| `beatmap_data` | `dict` | 谱面数据 |

---

### FetchingBeatmapsetEvent

**触发条件**：开始从 API 获取谱面集数据时触发。

| 字段            | 类型  | 说明      |
| --------------- | ----- | --------- |
| `beatmapset_id` | `int` | 谱面集 ID |

---

### BeatmapsetFetchedEvent

**触发条件**：成功从 API 获取谱面集数据后触发。

| 字段              | 类型   | 说明       |
| ----------------- | ------ | ---------- |
| `beatmapset_id`   | `int`  | 谱面集 ID  |
| `beatmapset_data` | `dict` | 谱面集数据 |

---

## PP 计算事件

### BeforeCalculatingPPEvent

**触发条件**：开始计算成绩的 PP 之前触发。

| 字段          | 类型        | 说明         |
| ------------- | ----------- | ------------ |
| `score`       | `ScoreData` | 成绩数据     |
| `score_id`    | `int`       | 成绩 ID      |
| `beatmap_raw` | `str`       | 原始谱面内容 |

---

### AfterCalculatingPPEvent

**触发条件**：成绩的 PP 计算完成后触发。

| 字段                    | 类型                    | 说明         |
| ----------------------- | ----------------------- | ------------ |
| `score`                 | `ScoreData`             | 成绩数据     |
| `score_id`              | `int`                   | 成绩 ID      |
| `beatmap_raw`           | `str`                   | 原始谱面内容 |
| `performance_attribute` | `PerformanceAttributes` | 表现属性     |

---

## HTTP 事件

### RequestReceivedEvent

**触发条件**：服务器收到 HTTP 请求时触发。

| 字段      | 类型      | 说明               |
| --------- | --------- | ------------------ |
| `time`    | `float`   | 请求接收时间       |
| `request` | `Request` | Starlette 请求对象 |

---

### RequestHandledEvent

**触发条件**：HTTP 请求处理完成时触发。

| 字段       | 类型      | 说明               |
| ---------- | --------- | ------------------ |
| `time`     | `float`   | 请求处理完成时间   |
| `request`  | `Request` | Starlette 请求对象 |
| `response` | `Any`     | 响应对象           |

---

## API Key 事件

### APIKeyCreatedEvent

**触发条件**：创建 v1 API Key 时触发。

| 字段      | 类型  | 说明         |
| --------- | ----- | ------------ |
| `user_id` | `int` | 用户 ID      |
| `key_id`  | `int` | API Key ID   |
| `name`    | `str` | API Key 名称 |

---

### APIKeyUpdatedEvent

**触发条件**：重命名 v1 API Key 时触发。

| 字段      | 类型  | 说明         |
| --------- | ----- | ------------ |
| `user_id` | `int` | 用户 ID      |
| `key_id`  | `int` | API Key ID   |
| `name`    | `str` | API Key 名称 |

---

### APIKeyDeletedEvent

**触发条件**：删除 v1 API Key 时触发。

| 字段      | 类型  | 说明         |
| --------- | ----- | ------------ |
| `user_id` | `int` | 用户 ID      |
| `key_id`  | `int` | API Key ID   |
| `name`    | `str` | API Key 名称 |

---

### APIKeyRegeneratedEvent

**触发条件**：重新生成 v1 API Key 时触发。

| 字段      | 类型  | 说明         |
| --------- | ----- | ------------ |
| `user_id` | `int` | 用户 ID      |
| `key_id`  | `int` | API Key ID   |
| `name`    | `str` | API Key 名称 |

---

## 谱面集事件

### BeatmapsetFavouriteChangedEvent

**触发条件**：用户收藏或取消收藏谱面集时触发。

| 字段            | 类型                                  | 说明      |
| --------------- | ------------------------------------- | --------- |
| `user_id`       | `int`                                 | 用户 ID   |
| `beatmapset_id` | `int`                                 | 谱面集 ID |
| `action`        | `Literal["favourite", "unfavourite"]` | 操作类型  |

---

### BeatmapsetRatedEvent

**触发条件**：用户为谱面集评分时触发。

| 字段            | 类型  | 说明      |
| --------------- | ----- | --------- |
| `user_id`       | `int` | 用户 ID   |
| `beatmapset_id` | `int` | 谱面集 ID |
| `rating`        | `int` | 评分      |

---

### BeatmapsetSyncRequestedEvent

**触发条件**：用户请求同步谱面集时触发。

| 字段            | 类型   | 说明         |
| --------------- | ------ | ------------ |
| `user_id`       | `int`  | 用户 ID      |
| `beatmapset_id` | `int`  | 谱面集 ID    |
| `immediate`     | `bool` | 是否立即同步 |

---

### BeatmapTagVoteChangedEvent

**触发条件**：用户添加或移除谱面标签投票时触发。

| 字段         | 类型                        | 说明     |
| ------------ | --------------------------- | -------- |
| `user_id`    | `int`                       | 用户 ID  |
| `beatmap_id` | `int`                       | 谱面 ID  |
| `tag_id`     | `int`                       | 标签 ID  |
| `action`     | `Literal["vote", "unvote"]` | 操作类型 |

---

## 社交事件

### UserRelationshipChangedEvent

**触发条件**：用户的好友/屏蔽关系被添加、更新或删除时触发。

| 字段                | 类型                                 | 说明        |
| ------------------- | ------------------------------------ | ----------- |
| `user_id`           | `int`                                | 用户 ID     |
| `target_user_id`    | `int`                                | 目标用户 ID |
| `relationship_type` | `Literal["friend", "block"]`         | 关系类型    |
| `action`            | `Literal["add", "update", "delete"]` | 操作类型    |

---

## 房间事件

### RoomCreatedEvent

**触发条件**：创建游玩列表房间时触发。

| 字段           | 类型           | 说明        |
| -------------- | -------------- | ----------- |
| `room_id`      | `int`          | 房间 ID     |
| `host_user_id` | `int`          | 房主用户 ID |
| `name`         | `str`          | 房间名称    |
| `category`     | `RoomCategory` | 房间分类    |

---

### RoomEndedEvent

**触发条件**：游玩列表房间结束时触发。

| 字段            | 类型  | 说明        |
| --------------- | ----- | ----------- |
| `room_id`       | `int` | 房间 ID     |
| `actor_user_id` | `int` | 操作用户 ID |

---

### RoomUserJoinedEvent

**触发条件**：用户加入游玩列表房间时触发。

| 字段      | 类型  | 说明    |
| --------- | ----- | ------- |
| `room_id` | `int` | 房间 ID |
| `user_id` | `int` | 用户 ID |

---

### RoomUserLeftEvent

**触发条件**：用户离开游玩列表房间时触发。

| 字段      | 类型  | 说明    |
| --------- | ----- | ------- |
| `room_id` | `int` | 房间 ID |
| `user_id` | `int` | 用户 ID |

---

## 战队事件

### TeamCreatedEvent

**触发条件**：创建战队时触发。

| 字段         | 类型       | 说明        |
| ------------ | ---------- | ----------- |
| `team_id`    | `int`      | 战队 ID     |
| `leader_id`  | `int`      | 队长用户 ID |
| `name`       | `str`      | 战队名称    |
| `short_name` | `str`      | 战队简称    |
| `playmode`   | `GameMode` | 游戏模式    |

---

### TeamUpdatedEvent

**触发条件**：战队信息被更新时触发。

| 字段             | 类型        | 说明               |
| ---------------- | ----------- | ------------------ |
| `team_id`        | `int`       | 战队 ID            |
| `actor_user_id`  | `int`       | 操作用户 ID        |
| `updated_fields` | `list[str]` | 发生变化的字段列表 |

---

### TeamDeletedEvent

**触发条件**：战队被删除时触发。

| 字段            | 类型  | 说明        |
| --------------- | ----- | ----------- |
| `team_id`       | `int` | 战队 ID     |
| `actor_user_id` | `int` | 操作用户 ID |
| `name`          | `str` | 战队名称    |
| `short_name`    | `str` | 战队简称    |

---

### TeamJoinRequestedEvent

**触发条件**：用户申请加入战队时触发。

| 字段      | 类型  | 说明    |
| --------- | ----- | ------- |
| `team_id` | `int` | 战队 ID |
| `user_id` | `int` | 用户 ID |

---

### TeamJoinRequestHandledEvent

**触发条件**：入队申请被接受或拒绝时触发。

| 字段            | 类型                              | 说明        |
| --------------- | --------------------------------- | ----------- |
| `team_id`       | `int`                             | 战队 ID     |
| `user_id`       | `int`                             | 用户 ID     |
| `actor_user_id` | `int`                             | 操作用户 ID |
| `action`        | `Literal["accepted", "rejected"]` | 处理结果    |

---

### TeamMemberRemovedEvent

**触发条件**：战队成员主动退出或被移除时触发。

| 字段            | 类型  | 说明        |
| --------------- | ----- | ----------- |
| `team_id`       | `int` | 战队 ID     |
| `user_id`       | `int` | 用户 ID     |
| `actor_user_id` | `int` | 操作用户 ID |

---

## 枚举类型

### ScoreType

成绩类型枚举。

| 值            | 说明     |
| ------------- | -------- |
| `SOLO`        | 单人游戏 |
| `MULTIPLAYER` | 多人游戏 |
