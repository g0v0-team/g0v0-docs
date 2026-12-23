# Connect to the Server from the lazer Client

The lazer client does not natively support connecting to a server via command
line parameters like stable. Therefore, there are mainly two methods to connect
to g0v0! server or other supported servers, as described below.

:::danger Danger

Regardless of the method being used, **DO NOT** attempt to connect to the
upstream server!

This could cause your account to be restricted!

:::

## Using g0v0!

The most stable method, as well as various customized features and optimizations.
Recommended for all platforms supported by the original lazer client.

### Steps

:::tip 提示

g0v0! connects to our server by default out of the box. g0v0! users can skip
those steps.

:::

1. **Download g0v0!**

   Download the latest version of the g0v0! client from
   [GitHub Releases](https://github.com/g0v0-team/g0v0/releases/latest).

2. **Configure the Server URL**

   In the settings, find the "Online" section, locate the "Custom API Server
   URL" setting, and enter your server address in the input field (e.g.,
   `lazer-api.g0v0.top`).

   ![g0v0-connect-to-server](../../images/g0v0-connect-to-server-en.jpg)

3. **Restart the Client**

   After entering the URL, exit and restart the client for the changes to take
   effect.

## Using `LazerAuthlibInjection`

[LazerAuthlibInjection](https://github.com/MingxuanGame/LazerAuthlibInjection)
is a ruleset that adds custom server support to the official lazer client.

:::danger Danger

Again, **this will result in your upstream account being banned!**

The upstream team has explicitly stated that using injection rulesets to connect
to official servers will result in account bans ([see this issue](https://github.com/Cai1Hsu/osu-plugins/issues/93)).

Only use this tool on **private development servers**, and ensure you have
logged out of or disconnected from the official servers before using it.

This project is not affiliated with or endorsed by upstream.
**Use at your own risk.**

**Do not report any issues regarding this ruleset to upstream.**

:::

### Supported Platforms

- Linux (amd64, arm64)
- Windows (amd64, arm64)
- macOS (Intel, Apple Silicon)

### Installation Steps

1. **Open the Data Directory**

   Open the lazer data directory from the settings panel.

   Default locations:
   - Windows: `%AppData%\osu!`
   - Linux: `~/.local/share/osu`
   - macOS: `~/Library/Application Support/osu`

2. **Install this Ruleset**

   Download the latest version from the
   [Releases page](https://github.com/MingxuanGame/LazerAuthlibInjection/releases/latest),
   and copy `osu.Game.Rulesets.EnhancedAuth.dll` to the `rulesets` directory.

3. **Configure LazerAuthlibInjection**

   In the settings panel, click `Rulesets`, then configure:
   - `API Url`: Your custom server API URL (e.g., `https://lazer-api.g0v0.top`)
   - `Website Url`: Your custom server website URL (e.g.,
     `https://osu.g0v0.top`)

   Then click `Save Changes` to save the settings.

   ![authlib-injection-settings](../../images/lazer-authlib-injection-connect-to-server-en.jpg)

4. **Restart the Client**

   Restart lazer for the configuration to take effect.

### Command Line Arguments

You can also pass settings via command line arguments:

| Argument                   | Description                                                          |
| -------------------------- | -------------------------------------------------------------------- |
| `--api-url` / `-devserver` | API URL                                                              |
| `--website-url`            | Website URL                                                          |
| `--client-id`              | Client ID                                                            |
| `--client-secret`          | Client Secret                                                        |
| `--spectator-url`          | Spectator service URL                                                |
| `--multiplayer-url`        | Multiplayer service URL                                              |
| `--metadata-url`           | Metadata service URL                                                 |
| `--bss-url`                | Beatmap submission service URL                                       |
| `--disable-sentry-logger`  | Disable sending Sentry logs to the upstream servers                  |
| `--non-g0v0-server`        | Disable g0v0-server specific features (Relax, custom ruleset scores) |

**Example:**

```bash
osu!.exe --api-url=lazer-api.g0v0.top --website-url=osu.g0v0.top --disable-sentry-logger
```
