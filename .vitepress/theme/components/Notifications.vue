<script setup lang="ts">
import { CircleCheck, OctagonX, X } from '@lucide/vue'
import { ToastClose, ToastRoot, ToastTitle, ToastViewport, useToastManager } from 'reka-ui'

defineProps<{ isChinese: boolean }>()

const { toasts } = useToastManager()
</script>

<template>
  <ToastRoot
    v-for="toast in toasts"
    :key="toast.id"
    :toast="toast"
    class="flex items-center gap-2 rounded-xl border bg-popover p-3 text-sm text-popover-foreground shadow-md"
  >
    <OctagonX v-if="toast.status === 'error'" class="size-4 shrink-0" aria-hidden="true" />
    <CircleCheck v-else class="size-4 shrink-0" aria-hidden="true" />
    <ToastTitle class="min-w-0 flex-1 wrap-break-word" />
    <ToastClose
      :aria-label="isChinese ? '关闭通知' : 'Dismiss notification'"
      class="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
    >
      <X class="size-4" aria-hidden="true" />
    </ToastClose>
  </ToastRoot>
  <ToastViewport
    :label="isChinese ? '通知（{hotkey}）' : 'Notifications ({hotkey})'"
    class="fixed inset-x-4 bottom-4 z-60 flex max-h-[calc(100dvh-2rem)] flex-col-reverse gap-2 overflow-y-auto px-1 sm:left-auto sm:w-96"
  />
</template>
