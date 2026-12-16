<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { Search, X } from '@lucide/vue'
import { FieldControl, FieldRoot } from 'reka-ui'
import {
  buildV2Reference,
  type Definition,
  type Labels,
  type V2FieldGroup,
  type V2FieldRow,
  type V2SectionRow,
} from './config-generator/config-model'

const props = defineProps<{
  definition: Definition
  trans: Labels
}>()

const { lang } = useData()
const zh = computed(() => lang.value.toLowerCase().startsWith('zh'))

const UI = {
  en: {
    searchPlaceholder: 'Search paths, descriptions, types or defaults…',
    configuration: 'Configuration',
    description: 'Description',
    type: 'Type',
    default: 'Default',
    count: '{n} options',
    matched: '{n} matched',
    empty: 'No matching configuration options.',
  },
  zh: {
    searchPlaceholder: '搜索配置路径、描述、类型或默认值…',
    configuration: '配置项',
    description: '描述',
    type: '类型',
    default: '默认值',
    count: '{n} 个配置项',
    matched: '匹配 {n} 项',
    empty: '没有匹配的配置项。',
  },
} as const

type UiStrings = { [K in keyof (typeof UI)['en']]: string }
const ui = computed<UiStrings>(() => (zh.value ? UI.zh : UI.en))

const sections = computed<V2SectionRow[]>(() => buildV2Reference(props.definition, props.trans))

function matchesField(field: V2FieldRow, q: string): boolean {
  return (
    field.path.toLowerCase().includes(q) ||
    field.description.toLowerCase().includes(q) ||
    (field.typeText || field.kind).toLowerCase().includes(q) ||
    field.defaultText.toLowerCase().includes(q)
  )
}

const query = ref('')
const normalizedQuery = computed(() => query.value.trim().toLowerCase())

const filteredSections = computed<V2SectionRow[]>(() => {
  const q = normalizedQuery.value
  if (!q) return sections.value
  const matched: V2SectionRow[] = []
  for (const section of sections.value) {
    const sectionMatches =
      section.title.toLowerCase().includes(q) || section.file.toLowerCase().includes(q)
    if (sectionMatches) {
      matched.push(section)
      continue
    }
    const groups: V2FieldGroup[] = []
    for (const group of section.groups) {
      const groupMatches = !!group.title && group.title.toLowerCase().includes(q)
      const fields = groupMatches ? group.fields : group.fields.filter(f => matchesField(f, q))
      if (fields.length) groups.push({ title: group.title, fields })
    }
    if (groups.length) matched.push({ ...section, groups })
  }
  return matched
})

const totalCount = computed(() =>
  sections.value.reduce(
    (sum, section) => sum + section.groups.reduce((n, group) => n + group.fields.length, 0),
    0
  )
)
const matchedCount = computed(() =>
  filteredSections.value.reduce(
    (sum, section) => sum + section.groups.reduce((n, group) => n + group.fields.length, 0),
    0
  )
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
      :key="section.file"
      class="g0v0-card gap-0 overflow-hidden py-0"
    >
      <div class="g0v0-card-header border-b px-4 py-4">
        <div class="g0v0-card-title flex flex-wrap items-center gap-2 text-base">
          {{ section.title }}
          <span data-variant="outline" class="g0v0-badge font-mono text-[10px] font-normal">
            {{ section.groups.reduce((n, group) => n + group.fields.length, 0) }}
          </span>
        </div>
        <div
          v-if="section.description"
          class="g0v0-card-description leading-relaxed [&_a]:underline"
          v-html="section.description"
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
              <template
                v-for="(group, groupIndex) in section.groups"
                :key="`${section.file}-${group.title ?? 'main'}-${groupIndex}`"
              >
                <tr v-if="group.title" class="g0v0-group-row">
                  <td colspan="4" class="px-4">
                    <span class="text-xs font-medium text-foreground">{{ group.title }}</span>
                  </td>
                </tr>
                <tr v-for="field in group.fields" :key="`${group.title ?? ''}-${field.path}`">
                  <td class="pl-4 align-top whitespace-normal">
                    <span
                      class="inline-block rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium break-all text-foreground"
                    >
                      {{ field.path }}
                    </span>
                  </td>
                  <td class="min-w-44 align-top whitespace-normal text-xs leading-relaxed">
                    {{ field.description }}
                  </td>
                  <td class="align-top whitespace-normal">
                    <span
                      data-variant="outline"
                      class="g0v0-badge font-mono text-[10px] font-normal"
                    >
                      {{ field.typeText || field.kind }}
                    </span>
                  </td>
                  <td class="pr-4 align-top whitespace-normal">
                    <span
                      class="inline-block rounded bg-muted px-1.5 py-0.5 font-mono text-xs break-all"
                    >
                      {{ field.defaultText }}
                    </span>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
