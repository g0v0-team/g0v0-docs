<script setup lang="ts">
import V2ConfigReference from '@theme/components/V2ConfigReference.vue';
import { data } from './v2-configuration.data.ts';
</script>

# v2 配置

本页面列出了所有在 v2 服务的 `config/*.json`
配置文件中可用的配置选项及其说明。v1（`.env`）的配置项请参考[配置](../reference/configurations)。

::: warning 警告

在生产环境中，请务必更改默认的密钥和密码！

:::

:::tip 文档贡献者提示

此页面是自动生成的，任何更改都将被覆盖。如果你想要更改翻译，请在
`src/data/v2-configuration/zh-CN.js`
中修改。配置项的定义（路径、类型、默认值）位于同目录的 `src/data`
文件夹内，请勿在此页面中重复维护。点击左下角的 "在 GitHub 上编辑此页" 链接可以直接跳转到翻译文件的编辑页面。

:::

<V2ConfigReference :definition="data.definition" :trans="data.trans" />
