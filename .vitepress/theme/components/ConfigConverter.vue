<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useData } from 'vitepress'
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  FileCode2,
  FlaskConical,
  Info,
  Package,
  Search,
  Settings2,
  Trash2,
  TriangleAlert,
  Upload,
} from '@lucide/vue'
import {
  CheckboxIndicator,
  CheckboxRoot,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  FieldControl,
  FieldRoot,
  Primitive,
  Label,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  useToastManager,
} from 'reka-ui'
import {
  DEFAULT_OPTIONS,
  convertEnvToV2,
  highlightJson,
  toJsonText,
  type ConvertedConfig,
} from './config-converter/convert'
import { createZipBlob } from './config-converter/zip'

const { lang } = useData()
const { add: notify } = useToastManager()
const zh = computed(() => lang.value.toLowerCase().startsWith('zh'))

const STRINGS = {
  en: {
    inputTitle: '1. Paste your g0v0-server v1 .env content',
    inputHint: 'Everything is converted locally in your browser — no data is uploaded.',
    upload: 'Upload file',
    sample: 'Load sample',
    clear: 'Clear',
    otherTitle: 'Other v2 settings',
    otherHint: 'v2-only options, generated with defaults — click to configure',
    generalSection: 'general.json',
    realtimeSection: 'realtime.json',
    chatSection: 'chat.json (optional)',
    useLegacyDatabase: 'Use the v1 MySQL (legacy) database',
    postgresqlConnectionString: 'PostgreSQL connection string (used when the option above is off)',
    saveReplays: 'Save spectator replays',
    replayUploaderConcurrency: 'Replay uploader concurrency',
    maxStartedScores: 'Max concurrent started scores',
    hostPlaylistLimit: 'Host playlist item limit',
    guestPlaylistLimit: 'Guest playlist item limit',
    multiplayerDisconnectGracePeriod: 'Disconnect grace period (hh:mm:ss)',
    tournamentRoomRetentionPeriod: 'Tournament room retention period (hh:mm:ss)',
    maxActiveTournamentRooms: 'Max active tournament rooms per user',
    sentryEnvironment: 'Sentry environment tag',
    sentryTracesSampleRate: 'Sentry trace sample rate (0–1)',
    sentrySendDefaultPii: 'Send default PII to Sentry',
    channelLimit: 'Channel list limit',
    messageLengthLimit: 'Message length limit',
    announceMessageLengthLimit: 'Announcement length limit',
    publicBacklogLimitHours: 'Public backlog hours',
    activityTimeoutSeconds: 'Activity timeout (seconds)',
    recentMessageLimit: 'Recent messages attached',
    publicMessageLimit: 'Public messages per window',
    publicMessageWindowSeconds: 'Public rate window (seconds)',
    privateMessageLimit: 'Private messages per window',
    privateMessageWindowSeconds: 'Private rate window (seconds)',
    resetDefaults: 'Reset to defaults',
    outputTitle: '2. Generated v2 config files',
    outputHint:
      'Put these files into the config/ directory of your g0v0 server v2 (e.g. g0v0.Server.Realtime).',
    downloadAll: 'Download all (.zip)',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed — please copy manually.',
    downloaded: 'File downloaded',
    zipDownloaded: 'Bundle downloaded',
    download: 'Download',
    emptyInput:
      'Paste or upload your v1 .env above — the defaults below are used for missing values.',
    convertedTitle: 'Converted variables',
    convertedHint: 'Mapping between v1 .env variables and their v2 config targets.',
    convertCount: '{n} variables',
    convertedFile: 'v2 target',
    convertedEnv: 'v1 .env variable',
    searchPlaceholder: 'Filter variables or targets…',
    noResults: 'No matching variables.',
    unmappedTitle: 'Variables without a v2 counterpart',
    unknownTitle: 'Unrecognized variables',
    unknownHint:
      'These are not part of the known v1 .env set — please double-check their spelling.',
    warningsTitle: 'Warnings',
    storageWarning:
      'STORAGE_SETTINGS is not valid JSON, so the default options for the selected storage type were used.',
    chatNote:
      'chat.json is optional in v2 and has no v1 equivalent — the values start from the upstream (osu-web) defaults and can be changed in “Other v2 settings”.',
  },
  zh: {
    inputTitle: '1. 粘贴 g0v0-server v1 的 .env 内容',
    inputHint: '整个转换过程完全在浏览器本地完成，配置不会被上传到任何服务器。',
    upload: '上传文件',
    sample: '载入示例',
    clear: '清空',
    otherTitle: '其他 v2 设置',
    otherHint: 'v2 独有配置项，默认以默认值生成——点击展开配置',
    generalSection: 'general.json',
    realtimeSection: 'realtime.json',
    chatSection: 'chat.json（可选）',
    useLegacyDatabase: '使用 v1 MySQL（旧版）数据库',
    postgresqlConnectionString: 'PostgreSQL 连接字符串（取消勾选上面选项时使用）',
    saveReplays: '保存观战回放',
    replayUploaderConcurrency: '回放上传并发数',
    maxStartedScores: '单个会话最大同时开始分数',
    hostPlaylistLimit: '房主谱面列表上限',
    guestPlaylistLimit: '玩家谱面列表上限',
    multiplayerDisconnectGracePeriod: '断线保留时间 (hh:mm:ss)',
    tournamentRoomRetentionPeriod: '比赛房间保留时间 (hh:mm:ss)',
    maxActiveTournamentRooms: '每个用户最大活跃比赛房间数',
    sentryEnvironment: 'Sentry 环境标签',
    sentryTracesSampleRate: 'Sentry 性能采样率 (0–1)',
    sentrySendDefaultPii: '向 Sentry 发送默认 PII',
    channelLimit: '频道列表数量上限',
    messageLengthLimit: '消息长度上限',
    announceMessageLengthLimit: '公告消息长度上限',
    publicBacklogLimitHours: '公共频道历史保留（小时）',
    activityTimeoutSeconds: '活跃超时（秒）',
    recentMessageLimit: '附加最近消息数',
    publicMessageLimit: '公共频道每窗口条数',
    publicMessageWindowSeconds: '公共频道限速窗口（秒）',
    privateMessageLimit: '私信每窗口条数',
    privateMessageWindowSeconds: '私信限速窗口（秒）',
    resetDefaults: '恢复默认值',
    outputTitle: '2. 生成的 v2 配置文件',
    outputHint: '将这些文件放入 g0v0 server v2（例如 g0v0.Server.Realtime）的 config/ 目录中。',
    downloadAll: '打包下载全部 (.zip)',
    copy: '复制',
    copied: '已复制',
    copyFailed: '复制失败，请手动复制。',
    downloaded: '文件已下载',
    zipDownloaded: '压缩包已下载',
    download: '下载',
    emptyInput: '在上方粘贴或上传 v1 的 .env——缺失的变量将使用默认值。',
    convertedTitle: '已转换的变量',
    convertedHint: 'v1 .env 变量与其对应的 v2 配置目标之间的映射。',
    convertCount: '{n} 个变量',
    convertedFile: 'v2 目标',
    convertedEnv: 'v1 .env 变量',
    searchPlaceholder: '筛选变量或目标…',
    noResults: '没有匹配的变量。',
    unmappedTitle: '没有 v2 对应项的变量',
    unknownTitle: '未识别的变量',
    unknownHint: '这些变量不属于已知的 v1 .env 配置项，请检查拼写。',
    warningsTitle: '警告',
    storageWarning: 'STORAGE_SETTINGS 不是合法的 JSON，已改用所选存储类型的默认 Options。',
    chatNote:
      'chat.json 在 v2 中是可选文件，v1 中没有对应项——初始值为上游（osu-web）默认值，可在「其他 v2 设置」中修改。',
  },
} as const

/**
 * `STRINGS` is `as const`, so each locale has its own literal string type and
 * `en` is not interchangeable with `zh`. Keep the key set of `en` (so a missing
 * translation is a compile error) but widen the values to `string`.
 */
type Strings = { [K in keyof (typeof STRINGS)['en']]: string }

const t = computed<Strings>(() => (zh.value ? STRINGS.zh : STRINGS.en))

const SAMPLE_ENV = `MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=osu_api
MYSQL_USER=osu_api
MYSQL_PASSWORD=password
MYSQL_ROOT_PASSWORD=password
REDIS_URL=redis://127.0.0.1:6379
JWT_SECRET_KEY=your_jwt_secret_here
JWT_ALGORITHM=HS256
JWT_AUDIENCE=5
JWT_ISSUER=
OSU_CLIENT_ID=5
OSU_CLIENT_SECRET=FGc9GAtyHzeQDshWP5Ah7dega8hJACAJpQtw6OXk
OSU_WEB_CLIENT_ID=6
OSU_WEB_CLIENT_SECRET=your_osu_web_client_secret_here
SERVER_URL=http://localhost:8000/
FETCHER_CLIENT_ID=
FETCHER_CLIENT_SECRET=
BEATMAP_CACHE_EXPIRE_HOURS=24
ENABLE_RX=false
ENABLE_AP=false
ENABLE_ALL_BEATMAP_LEADERBOARD=false
SENTRY_DSN=
STORAGE_SERVICE=local
STORAGE_SETTINGS={"local_storage_path":"./storage"}
`

interface MappingRow {
  env: string
  target: string
}

const MAPPING_ROWS: MappingRow[] = [
  { env: 'MYSQL_HOST', target: 'general.json → MySqlHost' },
  { env: 'MYSQL_PORT', target: 'general.json → MySqlPort' },
  { env: 'MYSQL_DATABASE', target: 'general.json → MySqlDatabase' },
  { env: 'MYSQL_USER', target: 'general.json → MySqlUsername' },
  { env: 'MYSQL_PASSWORD', target: 'general.json → MySqlPassword' },
  { env: 'REDIS_URL', target: 'general.json → RedisHost' },
  { env: 'JWT_SECRET_KEY', target: 'general.json → JwtSecretKey' },
  { env: 'JWT_ALGORITHM', target: 'general.json → JwtAlgorithm' },
  { env: 'JWT_AUDIENCE', target: 'general.json → JwtAudience' },
  { env: 'JWT_ISSUER', target: 'general.json → JwtIssuer' },
  { env: 'OSU_CLIENT_ID', target: 'general.json → OsuClientId' },
  { env: 'OSU_CLIENT_SECRET', target: 'general.json → OsuClientSecret' },
  { env: 'OSU_WEB_CLIENT_ID', target: 'general.json → OsuWebClientId' },
  { env: 'OSU_WEB_CLIENT_SECRET', target: 'general.json → OsuWebClientSecret' },
  { env: 'FETCHER_CLIENT_ID', target: 'general.json → FetcherClientId' },
  { env: 'FETCHER_CLIENT_SECRET', target: 'general.json → FetcherClientSecret' },
  { env: 'BEATMAP_CACHE_EXPIRE_HOURS', target: 'general.json → FetcherBeatmapRawCacheExpireHours' },
  { env: 'SERVER_URL', target: 'general.json → ServerUrl' },
  { env: 'FRONTEND_URL', target: 'general.json → FrontendUrl' },
  { env: 'CORS_URLS', target: 'general.json → CORSAllowUrls' },
  {
    env: 'ENABLE_SUPPORTER_FOR_ALL_USERS',
    target: 'game.json → EnableSupporterForNewRegistration',
  },
  { env: 'SEASONAL_BACKGROUNDS', target: 'game.json → SeasonalBackgrounds' },
  { env: 'ENABLE_TOTP_VERIFICATION', target: 'verification.json → EnableTotpVerification' },
  { env: 'TOTP_ISSUER', target: 'verification.json → TotpIssuer' },
  { env: 'TOTP_SERVICE_NAME', target: 'verification.json → TotpServiceName' },
  { env: 'TOTP_USE_USERNAME_IN_LABEL', target: 'verification.json → TotpUseUsernameInLabel' },
  {
    env: 'ENABLE_TURNSTILE_VERIFICATION',
    target: 'verification.json → EnableTurnstileVerification',
  },
  { env: 'TURNSTILE_SECRET_KEY', target: 'verification.json → TurnstileSecretKey' },
  { env: 'TURNSTILE_DEV_MODE', target: 'verification.json → TurnstileDevMode' },
  { env: 'ENABLE_EMAIL_VERIFICATION', target: 'verification.json → EnableEmailVerification' },
  { env: 'ENABLE_SESSION_VERIFICATION', target: 'verification.json → EnableSessionVerification' },
  { env: 'ENABLE_MULTI_DEVICE_LOGIN', target: 'verification.json → EnableMultiDeviceLogin' },
  { env: 'MAX_TOKENS_PER_CLIENT', target: 'verification.json → MaxTokensPerClient' },
  { env: 'DEVICE_TRUST_DURATION_DAYS', target: 'verification.json → DeviceTrustDurationDays' },
  { env: 'TRUSTED_PROXIES', target: 'verification.json → TrustedProxies' },
  { env: 'TRUSTED_PROXY_SOURCES', target: 'verification.json → TrustedProxySources' },
  {
    env: 'TRUSTED_PROXY_REFRESH_MINUTES',
    target: 'verification.json → TrustedProxyRefreshMinutes',
  },
  { env: 'GEOIP_DEST_DIR', target: 'geoip.json → DatabaseDirectory' },
  { env: 'ENABLE_RX / ENABLE_OSU_RX', target: 'game.json → EnableRelax' },
  { env: 'ENABLE_AP / ENABLE_OSU_AP', target: 'game.json → EnableAutopilot' },
  { env: 'ENABLE_ALL_BEATMAP_LEADERBOARD', target: 'game.json → EnableAllBeatmapLeaderboard' },
  { env: 'SENTRY_DSN', target: 'realtime.json → Sentry.Dsn' },
  { env: 'STORAGE_SERVICE', target: 'storage.json → Type' },
  { env: 'STORAGE_SETTINGS', target: 'storage.json → Options' },
]

const UNMAPPED_NOTES: Record<string, { en: string; zh: string }> = {
  MYSQL_ROOT_PASSWORD: {
    en: 'Only used by Docker Compose when initializing the database container; the server itself does not read it.',
    zh: '仅用于 Docker Compose 初始化数据库容器，服务器本身不会读取它。',
  },
  ENABLE_V2_IPC: {
    en: 'This is a v1-side switch that enables IPC with the v2 server; nothing to configure on the v2 side.',
    zh: '这是 v1 服务端的开关，用于启用与 v2 服务端的 IPC 互通，v2 服务端无需配置。',
  },
}

const REALTIME_NUMBER_FIELDS = [
  'replayUploaderConcurrency',
  'maxStartedScores',
  'hostPlaylistLimit',
  'guestPlaylistLimit',
  'maxActiveTournamentRooms',
] as const

const CHAT_NUMBER_FIELDS = [
  'channelLimit',
  'messageLengthLimit',
  'announceMessageLengthLimit',
  'publicBacklogLimitHours',
  'activityTimeoutSeconds',
  'recentMessageLimit',
  'publicMessageLimit',
  'publicMessageWindowSeconds',
  'privateMessageLimit',
  'privateMessageWindowSeconds',
] as const

type NumericOptionKey =
  | (typeof REALTIME_NUMBER_FIELDS)[number]
  | (typeof CHAT_NUMBER_FIELDS)[number]
  | 'sentryTracesSampleRate'

type StringOptionKey =
  | 'postgresqlConnectionString'
  | 'multiplayerDisconnectGracePeriod'
  | 'tournamentRoomRetentionPeriod'
  | 'sentryEnvironment'

const envText = ref('')
const activeFile = ref(0)
const showOther = ref(false)
const mappingQuery = ref('')
const copied = ref(false)
const opts = reactive({ ...DEFAULT_OPTIONS })

const result = computed(() => convertEnvToV2(envText.value, opts))
const hasInput = computed(() => envText.value.trim().length > 0)
const fileHtml = computed(() => result.value.files.map(f => highlightJson(toJsonText(f.json))))

const filteredMappingRows = computed(() => {
  const query = mappingQuery.value.trim().toLowerCase()
  if (!query) return MAPPING_ROWS
  return MAPPING_ROWS.filter(
    row => row.env.toLowerCase().includes(query) || row.target.toLowerCase().includes(query)
  )
})

const mappingCount = computed(() =>
  t.value.convertCount.replace('{n}', String(MAPPING_ROWS.length))
)

function setStringOption(key: StringOptionKey, value: string | number) {
  opts[key] = String(value)
}

function setNumericOption(key: NumericOptionKey, value: string | number) {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(value)
  opts[key] = Number.isFinite(parsed) ? parsed : 0
}

function setLegacyDatabase(value: boolean | 'indeterminate') {
  opts.useLegacyDatabase = value === true
}

function setSaveReplays(value: boolean | 'indeterminate') {
  opts.saveReplays = value === true
}

function setSentrySendDefaultPii(value: boolean | 'indeterminate') {
  opts.sentrySendDefaultPii = value === true
}

function unmappedNote(name: string): string {
  const note = UNMAPPED_NOTES[name]
  return note ? note[zh.value ? 'zh' : 'en'] : ''
}

function triggerFileInput() {
  fileInput.value?.click()
}

const fileInput = ref<HTMLInputElement | null>(null)

function selectFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    envText.value = String(reader.result ?? '')
  }
  reader.readAsText(file)
  input.value = ''
}

function resetOther() {
  Object.assign(opts, DEFAULT_OPTIONS)
}

function downloadBlob(blob: Blob, filename: string, message: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
  notify({ title: message, status: 'success' })
}

function downloadFile(file: ConvertedConfig) {
  const blob = new Blob([toJsonText(file.json)], { type: 'application/json' })
  downloadBlob(blob, file.name, t.value.downloaded)
}

function downloadZip() {
  const encoder = new TextEncoder()
  const blob = createZipBlob(
    result.value.files.map(f => ({
      name: `config/${f.name}`,
      data: encoder.encode(toJsonText(f.json)),
    }))
  )
  downloadBlob(blob, 'g0v0-v2-config.zip', t.value.zipDownloaded)
}

let copiedTimer: ReturnType<typeof setTimeout> | undefined

async function copyActiveFile() {
  const file = result.value.files[activeFile.value]
  if (!file) return
  try {
    await navigator.clipboard.writeText(toJsonText(file.json))
    copied.value = true
    notify({ title: t.value.copied, status: 'success' })
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    notify({ title: t.value.copyFailed, status: 'error' })
  }
}
</script>

<template>
  <div class="g0v0-ui g0v0-config-tool">
    <div class="g0v0-card py-0">
      <div class="g0v0-card-header border-b pt-4">
        <div class="g0v0-card-title flex items-center gap-2">
          <span class="g0v0-config-title-icon bg-primary/10 text-primary">
            <FileCode2 class="size-5" />
          </span>
          {{ t.inputTitle }}
        </div>
        <div class="g0v0-card-description">{{ t.inputHint }}</div>
      </div>
      <div class="g0v0-card-content flex flex-col gap-3 pb-4">
        <div class="flex flex-wrap items-center gap-2">
          <Primitive
            as="button"
            class="g0v0-button"
            data-variant="outline"
            type="button"
            @click="triggerFileInput"
          >
            <Upload class="size-4" />
            {{ t.upload }}
          </Primitive>
          <Primitive
            as="button"
            class="g0v0-button"
            data-variant="secondary"
            type="button"
            @click="envText = SAMPLE_ENV"
          >
            <FlaskConical class="size-4" />
            {{ t.sample }}
          </Primitive>
          <Primitive
            as="button"
            class="g0v0-button"
            data-variant="ghost"
            type="button"
            @click="envText = ''"
          >
            <Trash2 class="size-4" />
            {{ t.clear }}
          </Primitive>
          <input
            ref="fileInput"
            class="hidden"
            type="file"
            accept=".env,.txt,text/plain"
            @change="selectFile"
          />
        </div>
        <FieldRoot>
          <FieldControl
            v-model="envText"
            as="textarea"
            :aria-label="t.inputTitle"
            class="g0v0-field-control min-h-48 resize-y font-mono sm:min-h-56"
            spellcheck="false"
            placeholder="MYSQL_HOST=localhost&#10;MYSQL_PORT=3306&#10;..."
          />
        </FieldRoot>
      </div>
    </div>

    <div class="g0v0-card py-1">
      <CollapsibleRoot v-model:open="showOther">
        <CollapsibleTrigger as-child>
          <button
            type="button"
            class="g0v0-card-content flex w-full cursor-pointer items-center gap-2 rounded-lg py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronRight
              class="size-5 shrink-0 text-muted-foreground transition-transform duration-200"
              :class="showOther && 'rotate-90'"
            />
            <Settings2 class="size-5 shrink-0 text-primary" />
            <span class="text-base font-medium">{{ t.otherTitle }}</span>
            <span class="ml-auto text-sm text-muted-foreground max-sm:hidden">
              {{ t.otherHint }}
            </span>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div class="g0v0-card-content flex flex-col gap-4 border-t py-4">
            <div class="flex flex-col gap-3">
              <div class="font-semibold text-foreground">
                {{ t.generalSection }}
              </div>
              <div class="flex items-center gap-2">
                <CheckboxRoot
                  id="cc-legacy-db"
                  class="g0v0-checkbox"
                  :model-value="opts.useLegacyDatabase"
                  @update:model-value="setLegacyDatabase"
                >
                  <CheckboxIndicator><Check class="size-4" /></CheckboxIndicator>
                </CheckboxRoot>
                <Label for="cc-legacy-db" class="cursor-pointer text-sm font-normal">
                  {{ t.useLegacyDatabase }}
                </Label>
              </div>
              <FieldRoot v-if="!opts.useLegacyDatabase" class="flex flex-col gap-1.5">
                <Label for="cc-pg-dsn" class="text-sm font-normal text-muted-foreground">
                  {{ t.postgresqlConnectionString }}
                </Label>
                <FieldControl
                  id="cc-pg-dsn"
                  class="g0v0-field-control font-mono text-sm"
                  spellcheck="false"
                  :model-value="opts.postgresqlConnectionString"
                  @update:model-value="
                    value => setStringOption('postgresqlConnectionString', value)
                  "
                />
              </FieldRoot>
            </div>

            <div class="flex flex-col gap-3">
              <div class="font-semibold text-foreground">
                {{ t.realtimeSection }}
              </div>
              <div class="flex items-center gap-2">
                <CheckboxRoot
                  id="cc-save-replays"
                  class="g0v0-checkbox"
                  :model-value="opts.saveReplays"
                  @update:model-value="setSaveReplays"
                >
                  <CheckboxIndicator><Check class="size-4" /></CheckboxIndicator>
                </CheckboxRoot>
                <Label for="cc-save-replays" class="cursor-pointer text-sm font-normal">
                  {{ t.saveReplays }}
                </Label>
              </div>
              <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <FieldRoot
                  v-for="field in REALTIME_NUMBER_FIELDS"
                  :key="field"
                  class="flex flex-col gap-1.5"
                >
                  <Label :for="`cc-${field}`" class="text-sm font-normal text-muted-foreground">
                    {{ t[field] }}
                  </Label>
                  <FieldControl
                    :id="`cc-${field}`"
                    type="number"
                    min="0"
                    class="g0v0-field-control font-mono text-sm"
                    :model-value="opts[field]"
                    @update:model-value="value => setNumericOption(field, value)"
                  />
                </FieldRoot>
                <FieldRoot class="flex flex-col gap-1.5">
                  <Label for="cc-grace" class="text-sm font-normal text-muted-foreground">
                    {{ t.multiplayerDisconnectGracePeriod }}
                  </Label>
                  <FieldControl
                    id="cc-grace"
                    class="g0v0-field-control font-mono text-sm"
                    placeholder="00:00:30"
                    spellcheck="false"
                    :model-value="opts.multiplayerDisconnectGracePeriod"
                    @update:model-value="
                      value => setStringOption('multiplayerDisconnectGracePeriod', value)
                    "
                  />
                </FieldRoot>
                <FieldRoot class="flex flex-col gap-1.5">
                  <Label for="cc-room-retention" class="text-sm font-normal text-muted-foreground">
                    {{ t.tournamentRoomRetentionPeriod }}
                  </Label>
                  <FieldControl
                    id="cc-room-retention"
                    class="g0v0-field-control font-mono text-sm"
                    placeholder="00:30:00"
                    spellcheck="false"
                    :model-value="opts.tournamentRoomRetentionPeriod"
                    @update:model-value="
                      value => setStringOption('tournamentRoomRetentionPeriod', value)
                    "
                  />
                </FieldRoot>
                <FieldRoot class="flex flex-col gap-1.5">
                  <Label for="cc-sentry-env" class="text-sm font-normal text-muted-foreground">
                    {{ t.sentryEnvironment }}
                  </Label>
                  <FieldControl
                    id="cc-sentry-env"
                    class="g0v0-field-control font-mono text-sm"
                    spellcheck="false"
                    :model-value="opts.sentryEnvironment"
                    @update:model-value="value => setStringOption('sentryEnvironment', value)"
                  />
                </FieldRoot>
                <FieldRoot class="flex flex-col gap-1.5">
                  <Label for="cc-sentry-rate" class="text-sm font-normal text-muted-foreground">
                    {{ t.sentryTracesSampleRate }}
                  </Label>
                  <FieldControl
                    id="cc-sentry-rate"
                    type="number"
                    min="0"
                    max="1"
                    step="0.05"
                    class="g0v0-field-control font-mono text-sm"
                    :model-value="opts.sentryTracesSampleRate"
                    @update:model-value="value => setNumericOption('sentryTracesSampleRate', value)"
                  />
                </FieldRoot>
              </div>
              <div class="flex items-center gap-2">
                <CheckboxRoot
                  id="cc-sentry-pii"
                  class="g0v0-checkbox"
                  :model-value="opts.sentrySendDefaultPii"
                  @update:model-value="setSentrySendDefaultPii"
                >
                  <CheckboxIndicator><Check class="size-4" /></CheckboxIndicator>
                </CheckboxRoot>
                <Label for="cc-sentry-pii" class="cursor-pointer text-sm font-normal">
                  {{ t.sentrySendDefaultPii }}
                </Label>
              </div>
            </div>

            <div class="flex flex-col gap-3">
              <div class="font-semibold text-foreground">
                {{ t.chatSection }}
              </div>
              <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <FieldRoot
                  v-for="field in CHAT_NUMBER_FIELDS"
                  :key="field"
                  class="flex flex-col gap-1.5"
                >
                  <Label :for="`cc-${field}`" class="text-sm font-normal text-muted-foreground">
                    {{ t[field] }}
                  </Label>
                  <FieldControl
                    :id="`cc-${field}`"
                    type="number"
                    min="0"
                    class="g0v0-field-control font-mono text-sm"
                    :model-value="opts[field]"
                    @update:model-value="value => setNumericOption(field, value)"
                  />
                </FieldRoot>
              </div>
            </div>

            <div>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="resetOther"
              >
                <Trash2 class="size-4" />
                {{ t.resetDefaults }}
              </Primitive>
            </div>
          </div>
        </CollapsibleContent>
      </CollapsibleRoot>
    </div>

    <div class="g0v0-card py-0">
      <div class="g0v0-card-header border-b pt-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex flex-col gap-1.5">
            <div class="g0v0-card-title flex items-center gap-2">
              <span class="g0v0-config-title-icon bg-primary/10 text-primary">
                <Package class="size-5" />
              </span>
              {{ t.outputTitle }}
            </div>
            <div class="g0v0-card-description">{{ t.outputHint }}</div>
          </div>
          <Primitive as="button" class="g0v0-button" type="button" @click="downloadZip">
            <Package class="size-4 shrink-0" />
            {{ t.downloadAll }}
          </Primitive>
        </div>
      </div>
      <div class="g0v0-card-content flex flex-col gap-3 pb-4">
        <div
          v-if="!hasInput"
          class="flex items-center gap-2 rounded-lg border border-dashed px-3 py-2.5 text-sm text-muted-foreground"
        >
          <Info class="size-5 shrink-0" />
          <span>{{ t.emptyInput }}</span>
        </div>

        <TabsRoot
          class="flex flex-col gap-3"
          :model-value="String(activeFile)"
          @update:model-value="value => (activeFile = Number(value))"
        >
          <TabsList class="g0v0-tabs-list g0v0-file-tabs">
            <TabsTrigger
              v-for="(file, index) in result.files"
              :key="file.name"
              :value="String(index)"
              class="g0v0-tabs-trigger"
            >
              {{ file.name }}
            </TabsTrigger>
          </TabsList>
          <div class="flex flex-wrap items-center justify-end gap-1.5">
            <Primitive
              as="button"
              class="g0v0-button"
              data-variant="outline"
              type="button"
              @click="copyActiveFile"
            >
              <Check v-if="copied" class="size-4 text-green-600 dark:text-green-400" />
              <Copy v-else class="size-4" />
              {{ copied ? t.copied : t.copy }}
            </Primitive>
            <Primitive
              as="button"
              class="g0v0-button"
              data-variant="outline"
              type="button"
              @click="downloadFile(result.files[activeFile])"
            >
              <Download class="size-4" />
              {{ t.download }}
            </Primitive>
          </div>

          <TabsContent
            v-for="(file, index) in result.files"
            :key="file.name"
            :value="String(index)"
            class="g0v0-tabs-content mt-0 gap-2"
          >
            <div class="code-preview overflow-hidden rounded-lg border">
              <pre class="max-h-[520px] overflow-auto"><code v-html="fileHtml[index]"></code></pre>
            </div>
            <div
              v-if="file.name === 'chat.json'"
              class="flex items-start gap-1.5 text-sm text-muted-foreground"
            >
              <Info class="mt-0.5 size-4 shrink-0" />
              <span>{{ t.chatNote }}</span>
            </div>
          </TabsContent>
        </TabsRoot>
      </div>
    </div>

    <div
      v-if="result.warnings.length"
      role="alert"
      class="grid grid-cols-[auto_1fr] items-start gap-x-2 gap-y-1 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2.5 text-sm leading-relaxed text-destructive"
    >
      <TriangleAlert class="row-span-2 mt-0.5 size-5" aria-hidden="true" />
      <div class="col-start-2 font-medium">{{ t.warningsTitle }}</div>
      <div class="col-start-2 flex flex-col gap-1">
        <div v-for="warning in result.warnings" :key="warning" class="flex items-start gap-2">
          <span class="mt-1.5 size-1 shrink-0 rounded-full bg-current opacity-60" />
          <span>{{ warning === 'STORAGE_SETTINGS' ? t.storageWarning : warning }}</span>
        </div>
      </div>
    </div>

    <div class="g0v0-card py-0">
      <div class="g0v0-card-header border-b pt-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex flex-col gap-1.5">
            <div class="g0v0-card-title flex items-center gap-2">
              <span class="g0v0-config-title-icon bg-primary/10 text-primary">
                <Search class="size-5" />
              </span>
              {{ t.convertedTitle }}
              <span data-variant="secondary" class="g0v0-badge font-mono font-normal">
                {{ mappingCount }}
              </span>
            </div>
            <div class="g0v0-card-description">{{ t.convertedHint }}</div>
          </div>
          <FieldRoot class="relative w-64 max-sm:w-full">
            <Search
              class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <FieldControl
              v-model="mappingQuery"
              class="g0v0-field-control pl-9 text-sm"
              :aria-label="t.searchPlaceholder"
              :placeholder="t.searchPlaceholder"
            />
          </FieldRoot>
        </div>
      </div>
      <div class="g0v0-card-content pb-4">
        <div class="g0v0-table overflow-hidden rounded-lg border">
          <div class="max-h-[520px] overflow-auto">
            <table>
              <thead class="sticky top-0 z-10 bg-muted/90 backdrop-blur">
                <tr>
                  <th scope="col" class="pl-4">{{ t.convertedEnv }}</th>
                  <th scope="col" class="pr-4">{{ t.convertedFile }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in filteredMappingRows" :key="row.env">
                  <td class="pl-4">
                    <span class="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">
                      {{ row.env }}
                    </span>
                  </td>
                  <td class="pr-4 font-mono text-sm whitespace-normal">{{ row.target }}</td>
                </tr>
                <tr v-if="filteredMappingRows.length === 0">
                  <td colspan="2">
                    <div class="py-6 text-center text-sm text-muted-foreground">
                      {{ t.noResults }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div v-if="result.unmapped.length || result.unknown.length" class="g0v0-card py-0">
      <div class="g0v0-card-header border-b pt-4">
        <div class="g0v0-card-title flex items-center gap-2">
          <span class="g0v0-config-title-icon bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <TriangleAlert class="size-5" />
          </span>
          {{ t.unmappedTitle }}
          <span
            v-if="result.unmapped.length"
            data-variant="secondary"
            class="g0v0-badge font-mono font-normal"
          >
            {{ result.unmapped.length }}
          </span>
        </div>
      </div>
      <div class="g0v0-card-content flex flex-col gap-4 pb-4">
        <div v-if="result.unmapped.length" class="flex flex-col gap-2">
          <div class="flex flex-wrap gap-1.5">
            <div
              v-for="name in result.unmapped"
              :key="name"
              class="inline-flex flex-wrap items-center gap-1.5 rounded-md border bg-muted/40 px-2 py-1"
            >
              <span class="font-mono text-sm">{{ name }}</span>
              <span v-if="unmappedNote(name)" class="text-sm text-muted-foreground">
                — {{ unmappedNote(name) }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="result.unknown.length" class="flex flex-col gap-2">
          <div class="flex items-center gap-2 text-base font-medium">
            {{ t.unknownTitle }}
            <span data-variant="destructive" class="g0v0-badge font-mono font-normal">
              {{ result.unknown.length }}
            </span>
          </div>
          <div class="text-sm text-muted-foreground">{{ t.unknownHint }}</div>
          <div class="flex flex-wrap gap-1.5">
            <div
              v-for="name in result.unknown"
              :key="name"
              class="rounded-md border border-destructive/30 bg-destructive/5 px-2 py-1 font-mono text-sm text-destructive"
            >
              {{ name }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
