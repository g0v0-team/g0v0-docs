<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { Search, X } from '@lucide/vue'
import { FieldControl, FieldRoot } from 'reka-ui'

const props = defineProps<{
  definition: Record<string, any>
  trans: Record<string, any>
}>()

const { lang } = useData()
const zh = computed(() => lang.value.toLowerCase().startsWith('zh'))

const UI = {
  en: {
    searchPlaceholder: 'Search keys, aliases, descriptions or types…',
    configuration: 'Configuration',
    description: 'Description',
    type: 'Type',
    default: 'Default',
    alias: 'alias',
    count: '{n} options',
    matched: '{n} matched',
    empty: 'No matching configuration options.',
    notTranslated: '<Not Translated>',
    noType: '<No Type>',
  },
  zh: {
    searchPlaceholder: '搜索配置项、别名、描述或类型…',
    configuration: '配置项',
    description: '描述',
    type: '类型',
    default: '默认值',
    alias: '别名',
    count: '{n} 个配置项',
    matched: '匹配 {n} 项',
    empty: '没有匹配的配置项。',
    notTranslated: '<尚未翻译>',
    noType: '<暂无类型>',
  },
} as const

type UiStrings = { [K in keyof (typeof UI)['en']]: string }
const ui = computed<UiStrings>(() => (zh.value ? UI.zh : UI.en))

interface ReferenceRow {
  key: string
  aliases: string[]
  description: string
  type: string
  defaultText: string
}

interface ReferenceSection {
  key: string
  title: string
  descriptionHtml: string
  rows: ReferenceRow[]
}

function formatDefault(value: unknown, type: string): string {
  if (type === 'string' && value === '') return '""'
  if (value === null) return 'null'
  if (value === undefined) return ''
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

const sections = computed<ReferenceSection[]>(() => {
  const result: ReferenceSection[] = []
  for (const key in props.definition) {
    if (key.startsWith('$')) continue
    const group = props.definition[key] as Record<string, any>
    const groupTrans = (props.trans?.[key] ?? {}) as Record<string, any>
    const rows: ReferenceRow[] = []
    for (const ckey in group) {
      if (ckey.startsWith('$')) continue
      const cvalue = group[ckey] as Record<string, any>
      rows.push({
        key: ckey,
        aliases: Array.isArray(cvalue?.$aliases) ? cvalue.$aliases.map(String) : [],
        description: String(groupTrans[ckey] ?? ui.value.notTranslated),
        type: String(cvalue?.$type ?? ui.value.noType),
        defaultText: formatDefault(cvalue?.$default, String(cvalue?.$type ?? '')),
      })
    }
    result.push({
      key,
      title: String(groupTrans.$name ?? ui.value.notTranslated),
      descriptionHtml: typeof groupTrans.$description === 'string' ? groupTrans.$description : '',
      rows,
    })
  }
  return result
})

const query = ref('')
const normalizedQuery = computed(() => query.value.trim().toLowerCase())

const filteredSections = computed(() => {
  const q = normalizedQuery.value
  if (!q) return sections.value
  const matched: ReferenceSection[] = []
  for (const section of sections.value) {
    const sectionMatches =
      section.title.toLowerCase().includes(q) ||
      section.key.toLowerCase().includes(q) ||
      section.rows.some(row => row.key.toLowerCase().includes(q))
    const rows = sectionMatches
      ? section.rows.filter(row => {
          const s = section.title.toLowerCase().includes(q) || section.key.toLowerCase().includes(q)
          if (s) return true
          return matchesRow(row, q)
        })
      : section.rows.filter(row => matchesRow(row, q))
    if (rows.length) matched.push({ ...section, rows })
  }
  return matched
})

function matchesRow(row: ReferenceRow, q: string): boolean {
  return (
    row.key.toLowerCase().includes(q) ||
    row.aliases.some(alias => alias.toLowerCase().includes(q)) ||
    row.description.toLowerCase().includes(q) ||
    row.type.toLowerCase().includes(q) ||
    row.defaultText.toLowerCase().includes(q)
  )
}

const totalCount = computed(() => sections.value.reduce((sum, s) => sum + s.rows.length, 0))
const matchedCount = computed(() =>
  filteredSections.value.reduce((sum, s) => sum + s.rows.length, 0)
)
const countText = computed(() => {
  const template = normalizedQuery.value ? ui.value.matched : ui.value.count
  return template.replace(
    '{n}',
    String(normalizedQuery.value ? matchedCount.value : totalCount.value)
  )
})
</script>

<template>
  <div class="g0v0-ui my-2 flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <FieldRoot class="relative w-full max-w-sm">
        <Search
          class="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <FieldControl
          v-model="query"
          class="g0v0-field-control h-9 pr-8 pl-8 text-sm"
          :aria-label="ui.searchPlaceholder"
          :placeholder="ui.searchPlaceholder"
        />
        <button
          v-if="query"
          type="button"
          class="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Clear search"
          @click="query = ''"
        >
          <X class="size-3.5" />
        </button>
      </FieldRoot>
      <span data-variant="secondary" class="g0v0-badge font-mono text-[11px] font-normal">
        {{ countText }}
      </span>
    </div>

    <div
      v-if="filteredSections.length === 0"
      class="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground"
    >
      {{ ui.empty }}
    </div>

    <div
      v-for="section in filteredSections"
      :key="section.key"
      class="g0v0-card gap-0 overflow-hidden py-0"
    >
      <div class="g0v0-card-header border-b px-4 py-4">
        <div class="g0v0-card-title flex flex-wrap items-center gap-2 text-base">
          {{ section.title }}
          <span data-variant="secondary" class="g0v0-badge font-mono text-[10px] font-normal">
            {{ section.key }}
          </span>
          <span data-variant="outline" class="g0v0-badge font-mono text-[10px] font-normal">
            {{ section.rows.length }}
          </span>
        </div>
        <div
          v-if="section.descriptionHtml"
          class="g0v0-card-description leading-relaxed [&_a]:underline"
          v-html="section.descriptionHtml"
        />
      </div>
      <div class="g0v0-card-content p-0">
        <div class="g0v0-table overflow-x-auto">
          <table class="min-w-[600px] table-fixed">
            <colgroup>
              <col class="w-[26%]" />
              <col />
              <col class="w-24" />
              <col class="w-[24%]" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" class="pl-4">{{ ui.configuration }}</th>
                <th scope="col">{{ ui.description }}</th>
                <th scope="col">{{ ui.type }}</th>
                <th scope="col" class="pr-4">{{ ui.default }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in section.rows" :key="row.key">
                <td class="pl-4 align-top whitespace-normal">
                  <div class="flex flex-col gap-1">
                    <span
                      class="w-fit rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium break-all text-foreground"
                    >
                      {{ row.key }}
                    </span>
                    <div
                      v-if="row.aliases.length"
                      class="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground"
                    >
                      <span>{{ ui.alias }}:</span>
                      <span
                        v-for="alias in row.aliases"
                        :key="alias"
                        class="rounded border px-1 font-mono"
                      >
                        {{ alias }}
                      </span>
                    </div>
                  </div>
                </td>
                <td class="min-w-44 align-top whitespace-normal text-xs leading-relaxed">
                  {{ row.description }}
                </td>
                <td class="align-top whitespace-normal">
                  <span data-variant="outline" class="g0v0-badge font-mono text-[10px] font-normal">
                    {{ row.type }}
                  </span>
                </td>
                <td class="pr-4 align-top whitespace-normal">
                  <span
                    class="inline-block rounded bg-muted px-1.5 py-0.5 font-mono text-xs break-all"
                  >
                    {{ row.defaultText }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
