<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { ToastProvider } from 'reka-ui'
import Notifications from './components/Notifications.vue'

const { Layout: DefaultLayout } = DefaultTheme
const { lang } = useData()
const isChinese = computed(() => lang.value.toLowerCase().startsWith('zh'))
</script>

<template>
  <ToastProvider :label="isChinese ? '通知' : 'Notification'" :duration="4000" disable-swipe>
    <DefaultLayout />
    <Notifications :is-chinese="isChinese" />
  </ToastProvider>
</template>
