<script setup lang="ts">
import ConfigReference from '@theme/components/ConfigReference.vue';
import { data } from './configuration.data.ts';

const commitUrl = `https://github.com/g0v0-team/g0v0-server/commit/${data.definition.$commit}`;
</script>

# 配置

本页面列出了所有在 `.env` 文件中可用的配置选项及其说明。

::: warning 警告

在生产环境中，请务必更改默认的密钥和密码！

:::

:::tip 文档贡献者提示

此文件是自动生成的，任何更改都将被覆盖。如果你想要更改翻译，请在
`src/data/configuration/zh-CN.js`
中修改。点击左下角的 "在 GitHub 上编辑此页" 链接可以直接跳转到该文件的编辑页面。

上次生成于 <code>{{ data.definition.$timestamp }}</code>
(提交：<code><a :href="commitUrl">{{ data.definition.$commit }}</a></code>)。

:::

<ConfigReference :definition="data.definition" :trans="data.trans" />
