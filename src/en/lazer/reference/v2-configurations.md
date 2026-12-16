<script setup lang="ts">
import V2ConfigReference from '@theme/components/V2ConfigReference.vue';
import { data } from './v2-configuration.data.ts';
</script>

# v2 Configurations

This page lists all configuration options available in the v2 services'
`config/*.json` configuration files and their descriptions. For the v1 (`.env`)
options, see [Configurations](../reference/configurations).

::: warning Warning

In a production environment, be sure to change the default keys and passwords!

:::

:::tip Documentation Contributor Tip

This page is auto-generated, and any changes will be overwritten. If you want to
modify the translation, please edit `src/data/v2-configuration/en.js`. The field
definitions (paths, types, defaults) live in the sibling `src/data` directory —
do not maintain them on this page. Click the "Edit this page on GitHub" link at
the bottom left to jump directly to the editing page of the translation file.

:::

<V2ConfigReference :definition="data.definition" :trans="data.trans" />
