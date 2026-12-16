# Built-in Events

All events inherit from the `PluginEvent` base class. They can be imported from
`app.models.events`, or from their individual submodules (such as
`app.models.events.user`).

## Base Class

### PluginEvent

Base class for all plugin events, inherits from `pydantic.BaseModel`.

```python
from app.models.events import PluginEvent
```

---

## User Events

### UserRegisteredEvent

**Trigger**: Triggered when a user registers an account.

| Field          | Type  | Description         |
| -------------- | ----- | ------------------- |
| `user_id`      | `int` | User ID             |
| `username`     | `str` | Username            |
| `country_code` | `str` | Country/region code |

---

### UserLoginEvent

**Trigger**: Triggered after a user successfully logs in and a login session is
created.

| Field                 | Type                              | Description                     |
| --------------------- | --------------------------------- | ------------------------------- |
| `user_id`             | `int`                             | User ID                         |
| `token_id`            | `int`                             | Token ID                        |
| `client_id`           | `int`                             | OAuth client ID                 |
| `scopes`              | `list[str]`                       | Granted scopes                  |
| `ip_address`          | `str`                             | Login IP address                |
| `user_agent`          | `str \| None`                     | User agent                      |
| `country_code`        | `str`                             | Country/region code             |
| `trusted_device`      | `bool`                            | Whether the device is trusted   |
| `verification_method` | `Literal["totp", "mail"] \| None` | Verification method             |
| `session_id`          | `int`                             | Login session ID                |
| `session_verified`    | `bool`                            | Whether the session is verified |

---

### UserRenamedEvent

**Trigger**: Triggered when a user changes their username.

| Field          | Type  | Description  |
| -------------- | ----- | ------------ |
| `user_id`      | `int` | User ID      |
| `old_username` | `str` | Old username |
| `new_username` | `str` | New username |

---

### UserPageUpdatedEvent

**Trigger**: Triggered when a user updates their profile page.

| Field         | Type  | Description          |
| ------------- | ----- | -------------------- |
| `user_id`     | `int` | User ID              |
| `raw_length`  | `int` | Raw content length   |
| `html_length` | `int` | Rendered HTML length |

---

### UserPreferencesUpdatedEvent

**Trigger**: Triggered when a user updates or clears their preferences/profile
fields.

| Field            | Type                                      | Description    |
| ---------------- | ----------------------------------------- | -------------- |
| `user_id`        | `int`                                     | User ID        |
| `action`         | `Literal["update", "overwrite", "clear"]` | Action type    |
| `updated_fields` | `list[str]`                               | Changed fields |

---

## Chat Events

### MessageSentEvent

**Trigger**: Triggered when a user sends a message in chat.

| Field             | Type          | Description                 |
| ----------------- | ------------- | --------------------------- |
| `sender_id`       | `int`         | Sender user ID              |
| `channel_id`      | `int`         | Channel ID                  |
| `message_content` | `str`         | Message content             |
| `timestamp`       | `datetime`    | Send time                   |
| `type`            | `MessageType` | Message type                |
| `is_bot_command`  | `bool`        | Whether it is a bot command |

---

### JoinChannelEvent

**Trigger**: Triggered when a user joins a chat channel.

| Field        | Type  | Description |
| ------------ | ----- | ----------- |
| `user_id`    | `int` | User ID     |
| `channel_id` | `int` | Channel ID  |

---

### LeaveChannelEvent

**Trigger**: Triggered when a user leaves a chat channel.

| Field        | Type  | Description |
| ------------ | ----- | ----------- |
| `user_id`    | `int` | User ID     |
| `channel_id` | `int` | Channel ID  |

---

## Score Events

### ScoreCreatedEvent

**Trigger**: Triggered when a new score is created.

| Field            | Type        | Description    |
| ---------------- | ----------- | -------------- |
| `user_id`        | `int`       | User ID        |
| `beatmap_id`     | `int`       | Beatmap ID     |
| `beatmap_hash`   | `str`       | Beatmap hash   |
| `gamemode`       | `GameMode`  | Game mode      |
| `score_token`    | `int`       | Score token    |
| `score_type`     | `ScoreType` | Score type     |
| `client_version` | `str`       | Client version |

---

### SoloScoreCreatedEvent

**Inherits from**: `ScoreCreatedEvent`

**Trigger**: Triggered when a new solo score is created.

| Field        | Type        | Description               |
| ------------ | ----------- | ------------------------- |
| `score_type` | `ScoreType` | Fixed to `ScoreType.SOLO` |

---

### MultiplayerScoreCreatedEvent

**Inherits from**: `ScoreCreatedEvent`

**Trigger**: Triggered when a new multiplayer score is created.

| Field         | Type        | Description                      |
| ------------- | ----------- | -------------------------------- |
| `score_type`  | `ScoreType` | Fixed to `ScoreType.MULTIPLAYER` |
| `room_id`     | `int`       | Room ID                          |
| `playlist_id` | `int`       | Playlist ID                      |

---

### ScoreSubmittedEvent

**Trigger**: Triggered when a score is submitted for processing.

| Field             | Type                      | Description     |
| ----------------- | ------------------------- | --------------- |
| `user_id`         | `int`                     | User ID         |
| `submission_info` | `SoloScoreSubmissionInfo` | Submission info |
| `score_type`      | `ScoreType`               | Score type      |

---

### SoloScoreSubmittedEvent

**Inherits from**: `ScoreSubmittedEvent`

**Trigger**: Triggered when a solo score is submitted for processing.

| Field        | Type        | Description               |
| ------------ | ----------- | ------------------------- |
| `score_type` | `ScoreType` | Fixed to `ScoreType.SOLO` |

---

### MultiplayerScoreSubmittedEvent

**Inherits from**: `ScoreSubmittedEvent`

**Trigger**: Triggered when a multiplayer score is submitted for processing.

| Field         | Type        | Description                      |
| ------------- | ----------- | -------------------------------- |
| `score_type`  | `ScoreType` | Fixed to `ScoreType.MULTIPLAYER` |
| `room_id`     | `int`       | Room ID                          |
| `playlist_id` | `int`       | Playlist ID                      |

---

### ScoreProcessedEvent

**Trigger**: Triggered when a score has been processed.

| Field      | Type        | Description |
| ---------- | ----------- | ----------- |
| `score`    | `ScoreData` | Score data  |
| `score_id` | `int`       | Score ID    |

---

### ScoreDeletedEvent

**Trigger**: Triggered when a score is deleted.

| Field      | Type        | Description |
| ---------- | ----------- | ----------- |
| `score`    | `ScoreData` | Score data  |
| `score_id` | `int`       | Score ID    |

---

### ReplayUploadedEvent

**Trigger**: Triggered when a replay is uploaded.

| Field              | Type    | Description      |
| ------------------ | ------- | ---------------- |
| `score_id`         | `int`   | Score ID         |
| `uploader_user_id` | `int`   | Uploader user ID |
| `file_path`        | `str`   | File path        |
| `replay_data`      | `bytes` | Replay data      |

---

### ReplayDownloadedEvent

**Trigger**: Triggered when a replay is downloaded.

| Field                | Type          | Description                   |
| -------------------- | ------------- | ----------------------------- |
| `score_id`           | `int`         | Score ID                      |
| `owner_user_id`      | `int`         | Replay owner user ID          |
| `downloader_user_id` | `int \| None` | Downloader user ID (optional) |

---

## Beatmap Fetch Events

### FetchingBeatmapRawEvent

**Trigger**: Triggered when fetching raw beatmap content (.osu file).

| Field        | Type  | Description |
| ------------ | ----- | ----------- |
| `beatmap_id` | `int` | Beatmap ID  |

---

### BeatmapRawFetchedEvent

**Trigger**: Triggered after successfully fetching raw beatmap content.

| Field         | Type  | Description         |
| ------------- | ----- | ------------------- |
| `beatmap_id`  | `int` | Beatmap ID          |
| `beatmap_raw` | `str` | Raw beatmap content |

---

### FetchingBeatmapEvent

**Trigger**: Triggered when fetching beatmap data from the API.

| Field              | Type          | Description                 |
| ------------------ | ------------- | --------------------------- |
| `beatmap_id`       | `int \| None` | Beatmap ID (optional)       |
| `beatmap_checksum` | `str \| None` | Beatmap checksum (optional) |

---

### BeatmapFetchedEvent

**Trigger**: Triggered after successfully fetching beatmap data from the API.

| Field          | Type   | Description  |
| -------------- | ------ | ------------ |
| `beatmap_id`   | `int`  | Beatmap ID   |
| `beatmap_data` | `dict` | Beatmap data |

---

### FetchingBeatmapsetEvent

**Trigger**: Triggered when fetching beatmapset data from the API.

| Field           | Type  | Description   |
| --------------- | ----- | ------------- |
| `beatmapset_id` | `int` | Beatmapset ID |

---

### BeatmapsetFetchedEvent

**Trigger**: Triggered after successfully fetching beatmapset data from the API.

| Field             | Type   | Description     |
| ----------------- | ------ | --------------- |
| `beatmapset_id`   | `int`  | Beatmapset ID   |
| `beatmapset_data` | `dict` | Beatmapset data |

---

## PP Calculation Events

### BeforeCalculatingPPEvent

**Trigger**: Triggered before calculating PP for a score.

| Field         | Type        | Description         |
| ------------- | ----------- | ------------------- |
| `score`       | `ScoreData` | Score data          |
| `score_id`    | `int`       | Score ID            |
| `beatmap_raw` | `str`       | Raw beatmap content |

---

### AfterCalculatingPPEvent

**Trigger**: Triggered after calculating PP for a score.

| Field                   | Type                    | Description            |
| ----------------------- | ----------------------- | ---------------------- |
| `score`                 | `ScoreData`             | Score data             |
| `score_id`              | `int`                   | Score ID               |
| `beatmap_raw`           | `str`                   | Raw beatmap content    |
| `performance_attribute` | `PerformanceAttributes` | Performance attributes |

---

## HTTP Events

### RequestReceivedEvent

**Trigger**: Triggered when the server receives an HTTP request.

| Field     | Type      | Description              |
| --------- | --------- | ------------------------ |
| `time`    | `float`   | Request received time    |
| `request` | `Request` | Starlette request object |

---

### RequestHandledEvent

**Trigger**: Triggered when HTTP request processing is complete.

| Field      | Type      | Description              |
| ---------- | --------- | ------------------------ |
| `time`     | `float`   | Request handled time     |
| `request`  | `Request` | Starlette request object |
| `response` | `Any`     | Response object          |

---

## API Key Events

### APIKeyCreatedEvent

**Trigger**: Triggered when a v1 API key is created.

| Field     | Type  | Description  |
| --------- | ----- | ------------ |
| `user_id` | `int` | User ID      |
| `key_id`  | `int` | API key ID   |
| `name`    | `str` | API key name |

---

### APIKeyUpdatedEvent

**Trigger**: Triggered when a v1 API key is renamed.

| Field     | Type  | Description  |
| --------- | ----- | ------------ |
| `user_id` | `int` | User ID      |
| `key_id`  | `int` | API key ID   |
| `name`    | `str` | API key name |

---

### APIKeyDeletedEvent

**Trigger**: Triggered when a v1 API key is deleted.

| Field     | Type  | Description  |
| --------- | ----- | ------------ |
| `user_id` | `int` | User ID      |
| `key_id`  | `int` | API key ID   |
| `name`    | `str` | API key name |

---

### APIKeyRegeneratedEvent

**Trigger**: Triggered when a v1 API key is regenerated.

| Field     | Type  | Description  |
| --------- | ----- | ------------ |
| `user_id` | `int` | User ID      |
| `key_id`  | `int` | API key ID   |
| `name`    | `str` | API key name |

---

## Beatmapset Events

### BeatmapsetFavouriteChangedEvent

**Trigger**: Triggered when a user favourites or unfavourites a beatmapset.

| Field           | Type                                  | Description   |
| --------------- | ------------------------------------- | ------------- |
| `user_id`       | `int`                                 | User ID       |
| `beatmapset_id` | `int`                                 | Beatmapset ID |
| `action`        | `Literal["favourite", "unfavourite"]` | Action type   |

---

### BeatmapsetRatedEvent

**Trigger**: Triggered when a user rates a beatmapset.

| Field           | Type  | Description   |
| --------------- | ----- | ------------- |
| `user_id`       | `int` | User ID       |
| `beatmapset_id` | `int` | Beatmapset ID |
| `rating`        | `int` | Rating        |

---

### BeatmapsetSyncRequestedEvent

**Trigger**: Triggered when a user requests a beatmapset sync.

| Field           | Type   | Description                 |
| --------------- | ------ | --------------------------- |
| `user_id`       | `int`  | User ID                     |
| `beatmapset_id` | `int`  | Beatmapset ID               |
| `immediate`     | `bool` | Whether to sync immediately |

---

### BeatmapTagVoteChangedEvent

**Trigger**: Triggered when a user adds or removes a beatmap tag vote.

| Field        | Type                        | Description |
| ------------ | --------------------------- | ----------- |
| `user_id`    | `int`                       | User ID     |
| `beatmap_id` | `int`                       | Beatmap ID  |
| `tag_id`     | `int`                       | Tag ID      |
| `action`     | `Literal["vote", "unvote"]` | Action type |

---

## Relationship Events

### UserRelationshipChangedEvent

**Trigger**: Triggered when a user relationship is added, updated, or removed.

| Field               | Type                                 | Description       |
| ------------------- | ------------------------------------ | ----------------- |
| `user_id`           | `int`                                | User ID           |
| `target_user_id`    | `int`                                | Target user ID    |
| `relationship_type` | `Literal["friend", "block"]`         | Relationship type |
| `action`            | `Literal["add", "update", "delete"]` | Action type       |

---

## Room Events

### RoomCreatedEvent

**Trigger**: Triggered when a playlist room is created.

| Field          | Type           | Description   |
| -------------- | -------------- | ------------- |
| `room_id`      | `int`          | Room ID       |
| `host_user_id` | `int`          | Host user ID  |
| `name`         | `str`          | Room name     |
| `category`     | `RoomCategory` | Room category |

---

### RoomEndedEvent

**Trigger**: Triggered when a playlist room is ended.

| Field           | Type  | Description    |
| --------------- | ----- | -------------- |
| `room_id`       | `int` | Room ID        |
| `actor_user_id` | `int` | Acting user ID |

---

### RoomUserJoinedEvent

**Trigger**: Triggered when a user joins a playlist room.

| Field     | Type  | Description |
| --------- | ----- | ----------- |
| `room_id` | `int` | Room ID     |
| `user_id` | `int` | User ID     |

---

### RoomUserLeftEvent

**Trigger**: Triggered when a user leaves a playlist room.

| Field     | Type  | Description |
| --------- | ----- | ----------- |
| `room_id` | `int` | Room ID     |
| `user_id` | `int` | User ID     |

---

## Team Events

### TeamCreatedEvent

**Trigger**: Triggered when a team is created.

| Field        | Type       | Description     |
| ------------ | ---------- | --------------- |
| `team_id`    | `int`      | Team ID         |
| `leader_id`  | `int`      | Leader user ID  |
| `name`       | `str`      | Team name       |
| `short_name` | `str`      | Team short name |
| `playmode`   | `GameMode` | Game mode       |

---

### TeamUpdatedEvent

**Trigger**: Triggered when a team is updated.

| Field            | Type        | Description    |
| ---------------- | ----------- | -------------- |
| `team_id`        | `int`       | Team ID        |
| `actor_user_id`  | `int`       | Acting user ID |
| `updated_fields` | `list[str]` | Changed fields |

---

### TeamDeletedEvent

**Trigger**: Triggered when a team is deleted.

| Field           | Type  | Description     |
| --------------- | ----- | --------------- |
| `team_id`       | `int` | Team ID         |
| `actor_user_id` | `int` | Acting user ID  |
| `name`          | `str` | Team name       |
| `short_name`    | `str` | Team short name |

---

### TeamJoinRequestedEvent

**Trigger**: Triggered when a user requests to join a team.

| Field     | Type  | Description |
| --------- | ----- | ----------- |
| `team_id` | `int` | Team ID     |
| `user_id` | `int` | User ID     |

---

### TeamJoinRequestHandledEvent

**Trigger**: Triggered when a team join request is accepted or rejected.

| Field           | Type                              | Description    |
| --------------- | --------------------------------- | -------------- |
| `team_id`       | `int`                             | Team ID        |
| `user_id`       | `int`                             | User ID        |
| `actor_user_id` | `int`                             | Acting user ID |
| `action`        | `Literal["accepted", "rejected"]` | Action result  |

---

### TeamMemberRemovedEvent

**Trigger**: Triggered when a team member leaves or is removed.

| Field           | Type  | Description    |
| --------------- | ----- | -------------- |
| `team_id`       | `int` | Team ID        |
| `user_id`       | `int` | User ID        |
| `actor_user_id` | `int` | Acting user ID |

---

## Enum Types

### ScoreType

Score type enum.

| Value         | Description |
| ------------- | ----------- |
| `SOLO`        | Solo game   |
| `MULTIPLAYER` | Multiplayer |
