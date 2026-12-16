<script setup lang="ts">
/**
 * Manual configuration generator for g0v0-server.
 *
 * The v1 panel fills in every `.env` option of g0v0-server v1 and exports a
 * ready-to-use `.env`; the v2 panel fills in every `config/*.json` option of
 * g0v0 server v2 and exports the JSON files. Everything runs locally in the
 * browser.
 */

import { computed, reactive, ref } from 'vue'
import { useData } from 'vitepress'
import {
  Braces,
  Check,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  Copy,
  Download,
  FileInput,
  FileKey2,
  Info,
  Package,
  RotateCcw,
  X,
} from '@lucide/vue'
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  FieldControl,
  FieldRoot,
  Primitive,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  useToastManager,
} from 'reka-ui'
import { highlightJson, toJsonText } from './config-converter/convert'
import { createZipBlob } from './config-converter/zip'
import ConfigField from './config-generator/ConfigField.vue'
import {
  applyEnvText,
  buildGroups,
  buildV2Files,
  buildV2Model,
  createSectionsState,
  createState,
  createStorageOptions,
  highlightEnv,
  serializeEnv,
  type Field,
  type Group,
  type V2Model,
} from './config-generator/config-model'

const props = defineProps<{
  schema: {
    definition: Record<string, any>
    labels: Record<string, Record<string, string>>
    v2Definition: Record<string, any>
    v2Labels: Record<string, Record<string, string>>
  }
}>()

const { lang } = useData()
const { add: notify } = useToastManager()
const zh = computed(() => lang.value.toLowerCase().startsWith('zh'))

const STRINGS = {
  en: {
    intro:
      'Fill in the options below — both the v1 `.env` and the v2 `config/*.json` files are generated locally in your browser, so nothing (including passwords and secrets) is uploaded anywhere.',
    tabV1: 'v1 config (.env)',
    tabV2: 'v2 config (config/*.json)',
    v1Title: 'g0v0-server v1 configuration (.env)',
    v1Hint: 'Every option starts from the v1 default value; highlighted fields were changed.',
    v2Title: 'g0v0 server v2 configuration (config/*.json)',
    v2Hint:
      'Every option starts from the v2 default value. Put the generated files into the config/ directory of your v2 services (e.g. g0v0.Server.Realtime).',
    importEnv: 'Import .env',
    importPlaceholder: 'Paste an existing v1 .env here to load it into the form…',
    importApply: 'Load into form',
    cancel: 'Cancel',
    importApplied: 'Loaded {n} values from the pasted text.',
    importEmpty: 'No known v1 variable was found in the pasted text.',
    reset: 'Reset to defaults',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    storageType: 'Storage type',
    storageDesc: 'Storage backend shared by all v2 services',
    outputV1Title: 'Generated .env',
    outputV2Title: 'Generated config files',
    outputV1Hint: 'Save this as `.env` in the root directory of your g0v0-server v1 deployment.',
    chatNote:
      'config/chat.json is optional: when the file is absent every chat limit falls back to the osu-web default.',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed — please copy manually.',
    downloaded: 'File downloaded',
    zipDownloaded: 'Bundle downloaded',
    download: 'Download',
    downloadEnv: 'Download .env',
    downloadAll: 'Download all (.zip)',
  },
  zh: {
    intro:
      '在下方填写配置项——v1 的 `.env` 与 v2 的 `config/*.json` 都在浏览器本地生成，包括密码与密钥在内的所有内容都不会被上传。',
    tabV1: 'v1 配置（.env）',
    tabV2: 'v2 配置（config/*.json）',
    v1Title: 'g0v0-server v1 配置（.env）',
    v1Hint: '所有选项都以 v1 的默认值开始，改动过的选项会被高亮。',
    v2Title: 'g0v0 server v2 配置（config/*.json）',
    v2Hint:
      '所有选项都以 v2 的默认值开始。把生成的文件放入各个 v2 服务（例如 g0v0.Server.Realtime）的 config/ 目录即可。',
    importEnv: '导入 .env',
    importPlaceholder: '在此粘贴已有的 v1 .env 内容，即可导入到表单中……',
    importApply: '导入到表单',
    cancel: '取消',
    importApplied: '已从粘贴的内容中导入 {n} 个配置项。',
    importEmpty: '粘贴的内容中没有识别到已知的 v1 配置项。',
    reset: '恢复默认值',
    expandAll: '全部展开',
    collapseAll: '全部折叠',
    storageType: '存储类型',
    storageDesc: 'v2 各个服务共用的存储后端',
    outputV1Title: '生成的 .env',
    outputV2Title: '生成的配置文件',
    outputV1Hint: '将内容保存为 `.env`，放到 g0v0-server v1 部署的根目录中。',
    chatNote:
      'config/chat.json 是可选文件：不放入该文件时，所有聊天限制将使用来自 osu-web 的默认值。',
    copy: '复制',
    copied: '已复制',
    copyFailed: '复制失败，请手动复制。',
    downloaded: '文件已下载',
    zipDownloaded: '压缩包已下载',
    download: '下载',
    downloadEnv: '下载 .env',
    downloadAll: '打包下载全部 (.zip)',
  },
} as const

/**
 * `STRINGS` is `as const`, so each locale has its own literal string type and
 * `en` is not interchangeable with `zh`. Keep the key set of `en` (so a missing
 * translation is a compile error) but widen the values to `string`.
 */
type Strings = { [K in keyof (typeof STRINGS)['en']]: string }

const t = computed<Strings>(() => (zh.value ? STRINGS.zh : STRINGS.en))

/* -------------------------------------------------------------------------- */
/* v1 panel                                                                   */
/* -------------------------------------------------------------------------- */

const groups = computed(() => buildGroups(props.schema.definition, props.schema.labels))
const v1 = reactive<Record<string, string | number | boolean>>(createState(groups.value))
const openV1 = reactive<Record<string, boolean>>(
  Object.fromEntries(groups.value.map((group, index) => [group.key, index === 0]))
)

const envText = computed(() => serializeEnv(groups.value, v1))
const envHtml = computed(() => highlightEnv(envText.value))

function isChanged(field: Field): boolean {
  const value = v1[field.key]
  return typeof field.def === 'boolean' ? value !== field.def : String(value) !== String(field.def)
}

function changedCount(fields: Field[]): number {
  return fields.filter(isChanged).length
}

function setGroupOpen(key: string, open: boolean) {
  openV1[key] = open
}

function toggleAllV1(open: boolean) {
  for (const group of groups.value) openV1[group.key] = open
}

function resetV1() {
  const defaults = createState(groups.value)
  for (const key of Object.keys(defaults)) v1[key] = defaults[key]
  importMessage.value = ''
  notify({ title: t.value.reset, status: 'success' })
}

const showImport = ref(false)
const importText = ref('')
const importMessage = ref('')

function doImport() {
  const count = applyEnvText(groups.value, v1, importText.value)
  importMessage.value = count
    ? t.value.importApplied.replace('{n}', String(count))
    : t.value.importEmpty
  if (count) {
    showImport.value = false
    notify({ title: importMessage.value, status: 'success' })
  }
}

function closeImport() {
  showImport.value = false
  importText.value = ''
  importMessage.value = ''
}

/* -------------------------------------------------------------------------- */
/* v2 panel                                                                   */
/* -------------------------------------------------------------------------- */

const mode = ref<'v1' | 'v2'>('v1')
const v2Model = computed<V2Model>(() =>
  buildV2Model(props.schema.v2Definition, props.schema.v2Labels)
)
const v2 = reactive<Record<string, Record<string, string | number | boolean>>>(
  createSectionsState(v2Model.value.sections)
)
const storageType = ref(v2Model.value.storage.types[0] ?? 'Local')
const storageOptions = reactive(createStorageOptions(v2Model.value.storage))
const activeFile = ref(0)

const files = computed(() => buildV2Files(v2Model.value, v2, storageType.value, storageOptions))
const fileHtml = computed(() => files.value.map(file => highlightJson(toJsonText(file.json))))

const STORAGE_FILE = 'storage.json'
const openV2 = reactive<Record<string, boolean>>({
  ...Object.fromEntries(v2Model.value.sections.map(section => [section.key, false])),
  [STORAGE_FILE]: false,
})

function isV2Changed(file: string, field: Field): boolean {
  const value = v2[file]?.[field.key]
  return typeof field.def === 'boolean' ? value !== field.def : String(value) !== String(field.def)
}

function changedCountV2(file: string, fields: Field[]): number {
  return fields.filter(field => isV2Changed(file, field)).length
}

function isStorageChanged(type: string, field: Field): boolean {
  const value = storageOptions[type]?.[field.key]
  return typeof field.def === 'boolean' ? value !== field.def : String(value) !== String(field.def)
}

const storageFields = computed(() => v2Model.value.storage.optionFields[storageType.value] ?? [])
const storageChangedCount = computed(
  () =>
    (storageType.value !== (v2Model.value.storage.types[0] ?? 'Local') ? 1 : 0) +
    storageFields.value.filter(field => isStorageChanged(storageType.value, field)).length
)
const storageFieldCount = computed(() => storageFields.value.length + 1)

function setSectionOpen(key: string, open: boolean) {
  openV2[key] = open
}

function toggleAllV2(open: boolean) {
  for (const key of Object.keys(openV2)) openV2[key] = open
}

function onModeTab(value: unknown) {
  mode.value = value === 'v2' ? 'v2' : 'v1'
}

const GENERAL_FILE = 'general.json'
const MYSQL_FIELDS = [
  'MySqlHost',
  'MySqlPort',
  'MySqlDatabase',
  'MySqlUsername',
  'MySqlPassword',
  'PostgresqlConnectionString',
]

/**
 * `general.json` only shows the database options that are actually in use:
 * the MySQL fields with `UseLegacyDatabase: true`, and the PostgreSQL
 * connection string otherwise. Both are still written to the generated file.
 */
function visibleV2Fields(section: Group): Field[] {
  if (section.key !== GENERAL_FILE) return section.fields
  const legacy = v2[GENERAL_FILE]?.UseLegacyDatabase !== false
  return section.fields.filter(field => {
    if (field.key === 'PostgresqlConnectionString') return !legacy
    if (MYSQL_FIELDS.includes(field.key)) return legacy
    return true
  })
}

function resetV2() {
  const defaults = createSectionsState(v2Model.value.sections)
  for (const file of Object.keys(defaults)) {
    for (const key of Object.keys(defaults[file])) v2[file][key] = defaults[file][key]
  }
  const storageDefaults = createStorageOptions(v2Model.value.storage)
  storageType.value = v2Model.value.storage.types[0] ?? 'Local'
  for (const type of Object.keys(storageDefaults)) {
    for (const key of Object.keys(storageDefaults[type])) {
      storageOptions[type][key] = storageDefaults[type][key]
    }
  }
  notify({ title: t.value.reset, status: 'success' })
}

/* -------------------------------------------------------------------------- */
/* output helpers                                                             */
/* -------------------------------------------------------------------------- */

const copied = ref('')
let copiedTimer: ReturnType<typeof setTimeout> | undefined

async function copyText(text: string, key: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = key
    notify({ title: t.value.copied, status: 'success' })
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      if (copied.value === key) copied.value = ''
    }, 1500)
  } catch {
    notify({ title: t.value.copyFailed, status: 'error' })
  }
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

function downloadEnv() {
  downloadBlob(new Blob([envText.value], { type: 'text/plain' }), '.env', t.value.downloaded)
}

function downloadFile(index: number) {
  const file = files.value[index]
  downloadBlob(
    new Blob([toJsonText(file.json)], { type: 'application/json' }),
    file.name,
    t.value.downloaded
  )
}

function downloadZip() {
  const encoder = new TextEncoder()
  downloadBlob(
    createZipBlob(
      files.value.map(file => ({
        name: `config/${file.name}`,
        data: encoder.encode(toJsonText(file.json)),
      }))
    ),
    'g0v0-v2-config.zip',
    t.value.zipDownloaded
  )
}
</script>

<template>
  <div class="g0v0-ui g0v0-config-tool">
    <TabsRoot :model-value="mode" @update:model-value="onModeTab">
      <TabsList class="g0v0-tabs-list w-full max-w-md">
        <TabsTrigger value="v1" class="g0v0-tabs-trigger min-w-0 whitespace-normal">
          <FileKey2 class="size-4 shrink-0" />
          {{ t.tabV1 }}
        </TabsTrigger>
        <TabsTrigger value="v2" class="g0v0-tabs-trigger min-w-0 whitespace-normal">
          <Braces class="size-4 shrink-0" />
          {{ t.tabV2 }}
        </TabsTrigger>
      </TabsList>
    </TabsRoot>
    <!-- v1 ------------------------------------------------------------------ -->
    <template v-if="mode === 'v1'">
      <div class="g0v0-card py-0">
        <div class="g0v0-card-header border-b pt-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex flex-col gap-1.5">
              <div class="g0v0-card-title flex items-center gap-2">
                <span class="g0v0-config-title-icon bg-primary/10 text-primary">
                  <FileKey2 class="size-5" />
                </span>
                {{ t.v1Title }}
              </div>
              <div class="g0v0-card-description">{{ t.v1Hint }}</div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="showImport = !showImport"
              >
                <FileInput class="size-4 shrink-0" />
                {{ t.importEnv }}
              </Primitive>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="toggleAllV1(true)"
              >
                <ChevronsDown class="size-4 shrink-0" />
                {{ t.expandAll }}
              </Primitive>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="toggleAllV1(false)"
              >
                <ChevronsUp class="size-4 shrink-0" />
                {{ t.collapseAll }}
              </Primitive>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="ghost"
                type="button"
                @click="resetV1"
              >
                <RotateCcw class="size-4 shrink-0" />
                {{ t.reset }}
              </Primitive>
            </div>
          </div>
        </div>
        <div class="g0v0-card-content flex flex-col gap-3 pb-4">
          <div v-if="showImport" class="flex flex-col gap-2 rounded-lg border border-dashed p-3">
            <FieldRoot>
              <FieldControl
                v-model="importText"
                as="textarea"
                class="g0v0-field-control min-h-32 resize-y font-mono text-sm leading-relaxed"
                :aria-label="t.importPlaceholder"
                :placeholder="t.importPlaceholder"
                spellcheck="false"
              />
            </FieldRoot>
            <div class="flex flex-wrap items-center gap-2">
              <Primitive as="button" class="g0v0-button" type="button" @click="doImport">
                <ChevronsDown class="size-4 shrink-0" />
                {{ t.importApply }}
              </Primitive>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="closeImport"
              >
                <X class="size-4 shrink-0" />
                {{ t.cancel }}
              </Primitive>
              <span v-if="importMessage" class="text-sm text-muted-foreground">
                {{ importMessage }}
              </span>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <section
              v-for="group in groups"
              :key="group.key"
              class="border-t border-dashed pt-2 first:border-t-0 first:pt-0"
            >
              <CollapsibleRoot
                :open="openV1[group.key]"
                @update:open="value => setGroupOpen(group.key, value)"
              >
                <CollapsibleTrigger as-child>
                  <button
                    type="button"
                    class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-2 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <ChevronRight
                      class="size-5 shrink-0 text-muted-foreground transition-transform duration-200"
                      :class="openV1[group.key] && 'rotate-90'"
                    />
                    <span class="text-base font-medium">{{ group.name }}</span>
                    <span
                      class="rounded bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground"
                    >
                      {{ group.key }}
                    </span>
                    <span
                      v-if="changedCount(group.fields) > 0"
                      class="g0v0-badge ml-auto h-6 px-2 font-mono text-xs font-normal"
                    >
                      {{ changedCount(group.fields) }}/{{ group.fields.length }}
                    </span>
                    <span v-else class="ml-auto font-mono text-xs text-muted-foreground">
                      {{ group.fields.length }}
                    </span>
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div class="flex flex-col gap-3 px-1.5 pt-1 pb-3">
                    <div
                      v-if="group.description"
                      class="text-sm leading-relaxed text-muted-foreground"
                    >
                      {{ group.description }}
                    </div>
                    <div class="flex flex-col gap-2">
                      <ConfigField
                        v-for="field in group.fields"
                        :key="field.key"
                        v-model="v1[field.key]"
                        :kind="field.kind"
                        :label="field.label"
                        :hint="field.key"
                        :enum-values="field.enumValues"
                        :changed="isChanged(field)"
                      />
                    </div>
                  </div>
                </CollapsibleContent>
              </CollapsibleRoot>
            </section>
          </div>
        </div>
      </div>

      <div class="g0v0-card py-0">
        <div class="g0v0-card-header border-b pt-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex flex-col gap-1.5">
              <div class="g0v0-card-title flex items-center gap-2">
                <span class="g0v0-config-title-icon bg-primary/10 text-primary">
                  <FileKey2 class="size-5" />
                </span>
                {{ t.outputV1Title }}
              </div>
              <div class="g0v0-card-description">{{ t.outputV1Hint }}</div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="copyText(envText, 'env')"
              >
                <Check
                  v-if="copied === 'env'"
                  class="size-4 shrink-0 text-green-600 dark:text-green-400"
                />
                <Copy v-else class="size-4 shrink-0" />
                {{ copied === 'env' ? t.copied : t.copy }}
              </Primitive>
              <Primitive as="button" class="g0v0-button" type="button" @click="downloadEnv">
                <Download class="size-4 shrink-0" />
                {{ t.downloadEnv }}
              </Primitive>
            </div>
          </div>
        </div>
        <div class="g0v0-card-content pb-4">
          <div class="code-preview overflow-hidden rounded-lg border">
            <pre class="max-h-[560px] overflow-auto"><code v-html="envHtml"></code></pre>
          </div>
        </div>
      </div>
    </template>

    <!-- v2 ------------------------------------------------------------------ -->
    <template v-else>
      <div class="g0v0-card py-0">
        <div class="g0v0-card-header border-b pt-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex flex-col gap-1.5">
              <div class="g0v0-card-title flex items-center gap-2">
                <span class="g0v0-config-title-icon bg-primary/10 text-primary">
                  <Braces class="size-5" />
                </span>
                {{ t.v2Title }}
              </div>
              <div class="g0v0-card-description">{{ t.v2Hint }}</div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="toggleAllV2(true)"
              >
                <ChevronsDown class="size-4 shrink-0" />
                {{ t.expandAll }}
              </Primitive>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="toggleAllV2(false)"
              >
                <ChevronsUp class="size-4 shrink-0" />
                {{ t.collapseAll }}
              </Primitive>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="ghost"
                type="button"
                @click="resetV2"
              >
                <RotateCcw class="size-4 shrink-0" />
                {{ t.reset }}
              </Primitive>
            </div>
          </div>
        </div>
        <div class="g0v0-card-content flex flex-col gap-2 pb-4">
          <section
            v-for="section in v2Model.sections"
            :key="section.key"
            class="border-t border-dashed pt-2 first:border-t-0 first:pt-0"
          >
            <CollapsibleRoot
              :open="openV2[section.key]"
              @update:open="value => setSectionOpen(section.key, value)"
            >
              <CollapsibleTrigger as-child>
                <button
                  type="button"
                  class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-2 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <ChevronRight
                    class="size-5 shrink-0 text-muted-foreground transition-transform duration-200"
                    :class="openV2[section.key] && 'rotate-90'"
                  />
                  <span
                    class="rounded bg-muted px-2 py-0.5 font-mono text-sm font-medium text-primary"
                  >
                    {{ section.key }}
                  </span>
                  <span class="text-base font-medium">{{ section.name }}</span>
                  <span
                    v-if="changedCountV2(section.key, visibleV2Fields(section)) > 0"
                    data-variant="secondary"
                    class="g0v0-badge ml-auto h-6 px-2 font-mono text-xs font-normal"
                  >
                    {{ changedCountV2(section.key, visibleV2Fields(section)) }}/{{
                      visibleV2Fields(section).length
                    }}
                  </span>
                  <span v-else class="ml-auto font-mono text-xs text-muted-foreground">
                    {{ visibleV2Fields(section).length }}
                  </span>
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div class="flex flex-col gap-2 px-1.5 pt-1 pb-3">
                  <ConfigField
                    v-for="field in visibleV2Fields(section)"
                    :key="field.key"
                    v-model="v2[section.key][field.key]"
                    :kind="field.kind"
                    :label="field.label"
                    :hint="field.key"
                    :enum-values="field.enumValues"
                    :changed="isV2Changed(section.key, field)"
                  />
                </div>
              </CollapsibleContent>
            </CollapsibleRoot>
          </section>

          <section class="border-t border-dashed pt-2">
            <CollapsibleRoot
              :open="openV2[STORAGE_FILE]"
              @update:open="value => setSectionOpen(STORAGE_FILE, value)"
            >
              <CollapsibleTrigger as-child>
                <button
                  type="button"
                  class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-2 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <ChevronRight
                    class="size-5 shrink-0 text-muted-foreground transition-transform duration-200"
                    :class="openV2[STORAGE_FILE] && 'rotate-90'"
                  />
                  <span
                    class="rounded bg-muted px-2 py-0.5 font-mono text-sm font-medium text-primary"
                  >
                    {{ STORAGE_FILE }}
                  </span>
                  <span class="text-base font-medium">{{ t.storageDesc }}</span>
                  <span
                    v-if="storageChangedCount > 0"
                    data-variant="secondary"
                    class="g0v0-badge ml-auto h-6 px-2 font-mono text-xs font-normal"
                  >
                    {{ storageChangedCount }}/{{ storageFieldCount }}
                  </span>
                  <span v-else class="ml-auto font-mono text-xs text-muted-foreground">
                    {{ storageFieldCount }}
                  </span>
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div class="flex flex-col gap-2 px-1.5 pt-1 pb-3">
                  <ConfigField
                    :model-value="storageType"
                    kind="enum"
                    :label="t.storageType"
                    hint="Type"
                    :enum-values="v2Model.storage.types"
                    :enum-labels="v2Model.storage.typeLabels"
                    :changed="storageType !== (v2Model.storage.types[0] ?? 'Local')"
                    @update:model-value="value => (storageType = String(value))"
                  />
                  <ConfigField
                    v-for="field in storageFields"
                    :key="field.key"
                    v-model="storageOptions[storageType][field.key]"
                    :kind="field.kind"
                    :label="field.label"
                    :hint="field.key"
                    :enum-values="field.enumValues"
                    :changed="isStorageChanged(storageType, field)"
                  />
                </div>
              </CollapsibleContent>
            </CollapsibleRoot>
          </section>
        </div>
      </div>

      <div class="g0v0-card py-0">
        <div class="g0v0-card-header border-b pt-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex flex-col gap-1.5">
              <div class="g0v0-card-title flex items-center gap-2">
                <span class="g0v0-config-title-icon bg-primary/10 text-primary">
                  <Package class="size-4 shrink-0" />
                </span>
                {{ t.outputV2Title }}
              </div>
              <div class="g0v0-card-description">
                {{ files[activeFile]?.name }}
              </div>
            </div>
            <Primitive as="button" class="g0v0-button" type="button" @click="downloadZip">
              <Package class="size-5" />
              {{ t.downloadAll }}
            </Primitive>
          </div>
        </div>
        <div class="g0v0-card-content flex flex-col gap-3 pb-4">
          <TabsRoot
            class="flex flex-col gap-3"
            :model-value="String(activeFile)"
            @update:model-value="value => (activeFile = Number(value))"
          >
            <TabsList class="g0v0-tabs-list g0v0-file-tabs">
              <TabsTrigger
                v-for="(file, index) in files"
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
                @click="copyText(toJsonText(files[activeFile].json), 'file')"
              >
                <Check
                  v-if="copied === 'file'"
                  class="size-4 shrink-0 text-green-600 dark:text-green-400"
                />
                <Copy v-else class="size-4 shrink-0" />
                {{ copied === 'file' ? t.copied : t.copy }}
              </Primitive>
              <Primitive
                as="button"
                class="g0v0-button"
                data-variant="outline"
                type="button"
                @click="downloadFile(activeFile)"
              >
                <Download class="size-4 shrink-0" />
                {{ t.download }}
              </Primitive>
            </div>

            <TabsContent
              v-for="(file, index) in files"
              :key="file.name"
              :value="String(index)"
              class="g0v0-tabs-content mt-0 gap-2"
            >
              <div class="code-preview overflow-hidden rounded-lg border">
                <pre
                  class="max-h-[560px] overflow-auto"
                ><code v-html="fileHtml[index]"></code></pre>
              </div>
              <div
                v-if="file.name === 'chat.json'"
                class="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <Info class="mt-0.5 size-5 shrink-0" />
                <span>{{ t.chatNote }}</span>
              </div>
            </TabsContent>
          </TabsRoot>
        </div>
      </div>
    </template>
  </div>
</template>
