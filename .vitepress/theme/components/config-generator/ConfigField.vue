<script setup lang="ts">
/**
 * One editable configuration entry shared by the v1 and v2 panels of the
 * manual config generator.
 *
 * Layout (all items are stacked vertically in the parent):
 *   [type icon] | key
 *               | description
 *               | ─────────────────
 *               | input / control area
 */

import { computed, useId } from 'vue'
import {
  Braces,
  Check,
  ChevronDown,
  ChevronUp,
  Hash,
  List,
  ToggleLeft,
  Type as TypeIcon,
} from '@lucide/vue'
import {
  FieldControl,
  FieldRoot,
  Label,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectTrigger,
  SelectValue,
  SelectViewport,
  SwitchRoot,
  SwitchThumb,
} from 'reka-ui'

const props = defineProps<{
  modelValue: string | number | boolean
  kind: 'string' | 'int' | 'float' | 'bool' | 'enum' | 'json'
  /** translated description of the option */
  label: string
  /** raw configuration key shown as the item heading */
  hint?: string
  enumValues?: string[]
  /** optional localized labels for enum values */
  enumLabels?: Record<string, string>
  placeholder?: string
  /** highlight the entry because its value differs from the default */
  changed?: boolean
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: string | number | boolean): void
}>()

const id = useId()

const keyText = computed(() => props.hint || props.label)
const description = computed(() => (props.hint && props.label !== props.hint ? props.label : ''))
const numericValue = computed(() =>
  typeof props.modelValue === 'number' ? props.modelValue : String(props.modelValue)
)
const booleanValue = computed(() => props.modelValue === true)

const icon = computed(() => {
  switch (props.kind) {
    case 'int':
    case 'float':
      return Hash
    case 'json':
      return Braces
    case 'enum':
      return List
    case 'bool':
      return ToggleLeft
    default:
      return TypeIcon
  }
})

function emitString(value: string | number) {
  emit('update:modelValue', String(value))
}

function emitNumeric(value: string) {
  const number = Number.parseFloat(value)
  emit('update:modelValue', Number.isNaN(number) ? value : number)
}

function emitBool(value: boolean) {
  emit('update:modelValue', value)
}

function emitSelect(value: unknown) {
  emit('update:modelValue', String(value ?? ''))
}

function optionLabel(value: string): string {
  const localized = props.enumLabels?.[value]
  return localized && localized !== value ? `${localized} (${value})` : value
}
</script>

<template>
  <FieldRoot
    class="flex items-start gap-2.5 rounded-lg border p-3 transition-colors sm:gap-3 sm:px-3.5"
    :class="
      props.changed
        ? 'border-primary/40 bg-primary/5'
        : 'border-border/70 bg-muted/25 hover:border-primary/25'
    "
    :data-kind="props.kind"
  >
    <div
      class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors"
      :class="
        props.changed
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-border/60 bg-muted/50 text-muted-foreground'
      "
      :title="props.kind"
      aria-hidden="true"
    >
      <component :is="icon" class="size-4" />
    </div>

    <div class="flex min-w-0 flex-1 flex-col gap-2.5">
      <div class="flex flex-col gap-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <Label
            :for="id"
            class="cursor-pointer font-mono text-sm leading-snug font-semibold wrap-anywhere text-foreground"
          >
            {{ keyText }}
          </Label>
          <span
            v-if="props.changed"
            class="size-2 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
        </div>
        <div v-if="description" class="leading-relaxed wrap-break-word text-muted-foreground">
          {{ description }}
        </div>
      </div>

      <div>
        <div v-if="props.kind === 'bool'" class="flex items-center gap-3">
          <SwitchRoot
            :id="id"
            :model-value="booleanValue"
            class="g0v0-switch"
            @update:model-value="emitBool"
          >
            <SwitchThumb class="g0v0-switch-thumb" />
          </SwitchRoot>
          <span class="font-mono text-sm text-muted-foreground">
            {{ booleanValue ? 'true' : 'false' }}
          </span>
        </div>

        <SelectRoot
          v-else-if="props.kind === 'enum'"
          :model-value="String(props.modelValue)"
          @update:model-value="emitSelect"
        >
          <SelectTrigger
            :id="id"
            class="g0v0-select-trigger font-mono text-sm"
            :class="props.changed && 'border-primary/60'"
          >
            <SelectValue />
            <SelectIcon as-child>
              <ChevronDown class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </SelectIcon>
          </SelectTrigger>
          <SelectPortal>
            <SelectContent class="g0v0-select-content">
              <SelectScrollUpButton class="g0v0-select-scroll">
                <ChevronUp class="size-4" aria-hidden="true" />
              </SelectScrollUpButton>
              <SelectViewport class="p-1">
                <SelectItem
                  v-for="value in props.enumValues"
                  :key="value"
                  :value="value"
                  class="g0v0-select-item font-mono text-sm"
                >
                  <SelectItemText>{{ optionLabel(value) }}</SelectItemText>
                  <SelectItemIndicator class="shrink-0">
                    <Check class="size-4" aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              </SelectViewport>
              <SelectScrollDownButton class="g0v0-select-scroll">
                <ChevronDown class="size-4" aria-hidden="true" />
              </SelectScrollDownButton>
            </SelectContent>
          </SelectPortal>
        </SelectRoot>

        <FieldControl
          v-else-if="props.kind === 'json'"
          as="textarea"
          :id="id"
          class="g0v0-field-control min-h-28 resize-y bg-background font-mono text-sm leading-relaxed"
          rows="3"
          spellcheck="false"
          :placeholder="props.placeholder"
          :model-value="String(props.modelValue)"
          :class="props.changed && 'border-primary/60'"
          @update:model-value="emitString"
        />

        <FieldControl
          v-else-if="props.kind === 'int' || props.kind === 'float'"
          :id="id"
          type="number"
          class="g0v0-field-control bg-background font-mono text-sm"
          :step="props.kind === 'float' ? 'any' : '1'"
          :placeholder="props.placeholder"
          :model-value="numericValue"
          :class="props.changed && 'border-primary/60'"
          @update:model-value="emitNumeric"
        />

        <FieldControl
          v-else
          :id="id"
          type="text"
          class="g0v0-field-control bg-background font-mono text-sm"
          spellcheck="false"
          :placeholder="props.placeholder"
          :model-value="String(props.modelValue)"
          :class="props.changed && 'border-primary/60'"
          @update:model-value="emitString"
        />
      </div>
    </div>
  </FieldRoot>
</template>
