---
---

# External Content Services

To enrich the game client experience, g0v0! implements the **Wiki**, **Changelog**
and **News** endpoints, which are also upstream compatible.

Given that these three kinds of content are large in volume and should be
maintained separately, g0v0! reads them from specified external repositories and
returns them following API spec, while providing simple caching.

| Feature        | Endpoint                                                                    | Content source                                   |
| -------------- | --------------------------------------------------------------------------- | ------------------------------------------------ |
| Wiki           | `GET /api/v2/wiki/{locale}/{path}`                                          | `WIKI_REPOSITORY`        |
| Wiki images    | `GET /wiki/images/{path}`                                                   | `WIKI_CONTENT_ROOT` of the same repository       |
| Changelog      | `GET /api/v2/changelog`, `/api/v2/changelog/{stream}/{build}`, `/{version}` | `CHANGELOG_CONTENT_ROOT` of `CONTENT_REPOSITORY` |
| News           | `GET /api/v2/news`, `/api/v2/news/{news}`                                   | `NEWS_CONTENT_ROOT` of `CONTENT_REPOSITORY`      |
| Content images | `GET /content/images/{path}`                                                | `assets/` of `CONTENT_REPOSITORY`                |
| Image wrapper  | `GET /media-url?url=...`                                                    | —                                                |

## Features

The three content serving paths share the same reading and caching mechanism:

- **A single format only.** g0v0! always returns Markdown; the HTML format fields
  of a response are left empty, and the client should handle them as needed.
- **GitHub compatible.** Text is read from
  `*_RAW_BASE_URL/{owner}/{repo}/{branch}/{path}` and directories are listed
  through `*_LISTING_BASE_URL/repos/{owner}/{repo}/contents/{path}`.
- **Background warm-up.** Caches are warmed in the background at startup;
  repository access problems affect neither the other core features nor the
  existing content cache.
- **Strict handling.** An invalid content file is skipped outright; no fallback
  value is provided.

## Wiki

The wiki uses the layout of osu-wiki — one file per language, per page:

```text
{WIKI_CONTENT_ROOT}/{path}/{locale}.md
```

By default, g0v0! directly provides content from [`ppy/osu-wiki`](https://github.com/ppy/osu-wiki).

### Paths and redirects

`{path}` accepts all kinds of typical reference formats used by client, for example:

- `Gameplay/Accuracy`
- `/wiki/Gameplay/Accuracy`
- `Accuracy.md`

g0v0! also consults the `redirect.yaml` of the repository, and serves the page
after redirection when necessary.

### Page metadata

| Field               | Source                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `title`             | The `title` of the front matter → the first level-1 heading (link text) → derived from the path |
| `layout`            | The `layout` of the front matter                     |
| `tags`              | The `tags` of the front matter (inline list or single string)                                   |
| `subtitle`          | Title of the parent page; empty when the parent is not an article                               |
| `markdown`          | Passed through as written                                                                       |
| `available_locales` | The languages found by listing the directory                                                    |

### Images and `/media-url`

osu-wiki writes its images as `/wiki/shared/...` (absolute) or `img/...`
(relative to the article). The client resolves both and rewrites the `/wiki/`
segment into `/wiki/images/`, so the server offers:

- `GET /wiki/images/{path}` — returns wiki images.

### Content images

Images referenced by changelog entries and news posts are served at
`GET /content/images/{path}`, where `{path}` is relative to the `assets/`
directory of the content repository (for example
`/content/images/changelog/2026.1101.0/banner.png` maps to
`assets/changelog/2026.1101.0/banner.png`). The route is controlled by
`ENABLE_CONTENT_IMAGES` (enabled by default) and responds with
`Cache-Control: max-age=604800, public`.

### Pointing at your own repository

```dotenv
# Your own fork or mirror
WIKI_REPOSITORY=your-name/osu-wiki
WIKI_BRANCH=master
WIKI_CONTENT_ROOT=wiki
WIKI_RAW_BASE_URL=https://raw.githubusercontent.com
WIKI_LISTING_BASE_URL=https://api.github.com
# Listing goes through the GitHub API, which is rate limited when unauthenticated
WIKI_GITHUB_TOKEN=ghp_xxxxxxxx
WIKI_FALLBACK_LOCALE=en
```

`WIKI_RAW_BASE_URL` may also point at a repository of your own, as long as it
follows the `osu-wiki` structure.

## Changelog

All changelogs are stored in JSON format, with multiple layers:

```text
{CHANGELOG_CONTENT_ROOT}/
  streams.json                 # optional, describes the streams
  g0v0/
    2026.1009.0-g0v0.json      # one file per build
    2026.1002.0-g0v0.json
  robin/
    2026.1015.0-robin.json
```

The directory is the stream name (`changelog/g0v0/` is served at
`/api/v2/changelog/g0v0/...`) and the file name is the version of the build.

:::tip JSON Structure

The JSON Schema files at [`g0v0-news`](https://github.com/g0v0-team/g0v0-news)
provide details about those files' structure:

- Update stream definition: [`streams.schema.json`](https://github.com/g0v0-team/g0v0-news/blob/main/changelog/streams.schema.json)
- Release build: [`build.schema.json`](https://github.com/g0v0-team/g0v0-news/blob/main/changelog/build.schema.json)

:::

### Build File

A build file:

```json
{
  "version": "2026.1009.0-g0v0",
  "created_at": "2026-10-09 12:00:00 +0000",
  "entries": [
    {
      "type": "add",
      "category": "Client",
      "title": "Spectator mode",
      "message": "Watching a multiplayer room no longer requires a client restart.",
      "url": "https://github.com/g0v0-team/g0v0-server/pull/512"
    }
  ]
}
```

| Key               | Required | Notes                                                                                                                  |
| ----------------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| `version`         | yes      | Both `2026.1009.0` and `2026.1009.0-g0v0` are accepted. A `-suffix` names the stream, so it has to match the directory |
| `entries`         | yes      | At least one.                                                                                                          |
| `id`              | no       | Derived from the digits of `version`. Declare it when two builds spell the same digits                                 |
| `display_version` | no       | Defaults to `version` without the `-suffix` and any non-numeric characters, which is what the client shows             |
| `created_at`      | no       | Defaults to the date carried by `version`, at midnight UTC; neither means the build is refused                         |
| `users`           | no       | Users on this build, `0` by default.                                                                                   |
| `youtube_id`      | no       | Video shown above the changelog, as the bare identifier                                                                |

Rules for fields in a build file:

- `type` must be one of `add`, `fix` or `misc`;
- Must fill in either `title` or `message`;
- `category` is used for client grouping and is optional. By default, it is `Miscellaneous`;
- `url` is a URL relevant to the change. For GitHub PRs, `github_url` can be used;
- For major or featured changes, set `major: true` to let the client highlight it;
- `github_user` describes author information. GitHub or g0v0! user data is both allowed,
   but the field itself must exist.

### Streams

`streams.json` describes only the streams to be displayed; the list may be top
level or under a `streams` key:

```json
{
  "streams": [
    { "name": "g0v0", "id": 1, "display_name": "g0v0", "is_featured": true },
    { "name": "robin", "id": 2, "display_name": "robin" }
  ]
}
```

- `name` has to be the directory name, and is limited to lowercase letters,
  digits and dashes. `id` defaults to the position in the list, `display_name`
  to `name`.
- Featured streams are listed first.
- **`user_count` is not allowed here**, as it is calculated by g0v0! automatically.
- A directory nobody describes still shows up, under the directory name.
- A stream with no builds **does not appear**.

### Three ways to address a build

| Request                                  | Meaning                                                                     |
| ---------------------------------------- | --------------------------------------------------------------------------- |
| `GET /api/v2/changelog/{stream}/{build}` | A version of a given stream                                                 |
| `GET /api/v2/changelog/{version}`        | By version; a stream name is also accepted and resolves to its newest build |
| `GET /api/v2/changelog/{version}?key=id` | By build identifier                                                         |

Both `{build}` and `{version}` accept the version with or without its suffix.

### What a response says

- A listing is newest first and always **21 builds per page** (`search.limit`
  reports that figure), filtered by `stream`, `from`, `to` and `max_id`.
- Markdown bodies are returned unless `message_formats[]` is sent without
  `markdown`, in which case `message` is `null`. `message_html` is always
  `null`.
- The single-build endpoints carry `versions.next` and `versions.previous`
  (within the same stream); builds listed inside a page do not.
- `streams[]` of a listing carries `user_count` and `latest_build`; the
  `update_stream` nested in a build carries the four identifying fields only.

## News

### Post format

A post is written the way osu-wiki writes its `news/` articles — one Markdown
file per post, whose file name without `.md` is its slug, that is the `{news}`
of `/api/v2/news/{news}`. Posts may sit in a directory per year, or flat.

```markdown
---
title: A title
author: GooGuTeam
date: 2026-10-28 08:00:00 +0000
updated: 2026-10-28 09:30:00 +0000
---

![banner](/wiki/shared/news/2026-10-28-autumn-update/banner.jpg)

The opening paragraph becomes the preview in the listing.
```

| Key       | Required | Notes                                                                         |
| --------- | -------- | ----------------------------------------------------------------------------- |
| `title`   | yes      | Shown in the listing and the notification                                     |
| `author`  | yes      | Credited as written                                                           |
| `date`    | yes      | Publication time. Orders the listing, and the post goes public at this moment |
| `updated` | no       | Defaults to `date`                                                            |
| `id`      | no       | Numeric identifier, derived to the second from `date` when absent             |
| `series`  | no       | Omitted by default           |

The **first image** of the body becomes the listing banner:

- `/wiki/...` or `/wiki/images/...` → served by the wiki image endpoint of this
  server
- an absolute `http(s)://` URL → used as written
- any other relative path → resolved against the content repository

## Caching

| What                               | Lifetime                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------ |
| Wiki article text (404 included)   | `WIKI_CACHE_EXPIRE_SECONDS` (300s)                                                   |
| Wiki image bytes                   | `WIKI_RESOURCE_CACHE_EXPIRE_SECONDS` (3600s); a missing image is remembered for 300s |
| Wiki directory listing / redirects | `WIKI_RESOURCE_CACHE_EXPIRE_SECONDS` (3600s)                                         |
| Content files (404 included)       | `CONTENT_CACHE_EXPIRE_SECONDS` (300s)                                                |
| Parsed metadata (by blob SHA)      | 30 days (the key changes only when the file content changes)                         |
| Parsed snapshot                    | `CONTENT_INDEX_EXPIRE_SECONDS` (600s), refreshed in the background                   |
| Content directory listing          | `CONTENT_LISTING_CACHE_EXPIRE_SECONDS` (1800s)                                       |

## Troubleshooting

| Symptom                                           | Cause and fix                                                                                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v2/changelog` or `/api/v2/news` answers 503 | `CONTENT_LISTING_BASE_URL` is empty (nothing can be listed), or listing the repository failed (rate limit, private repository without a token) |
| The log says "No build ... could be read"         | The directory holds files, but all of them failed validation. The log names the file and the field — fix the file, not the server              |
| A new post or build does not show up              | Wait for `CONTENT_INDEX_EXPIRE_SECONDS` and `CONTENT_LISTING_CACHE_EXPIRE_SECONDS`, or clear the matching Redis keys to publish it now         |
| `content` or `message_html` is `null`             | Expected: the server only returns Markdown                                                                                                     |
| A post 404s although the file is there            | Its `date` is in the future, or its slug differs from the file name                                                                            |
| A wiki page 404s although the file is there       | Check `WIKI_CONTENT_ROOT`, the language file name, and the case of the path (repository paths are case sensitive)                              |
| Wiki images are broken                            | Images are served by this server: `ENABLE_WIKI` has to be on, and `/wiki/images/...` has to resolve                                            |
| Changelog / news images are broken                | Images are served by this server: `ENABLE_CONTENT_IMAGES` has to be on, and `/content/images/...` has to resolve                               |
| A browser gets 403 from `/media-url`              | Expected: the endpoint refuses browser requests                                                                                                |
