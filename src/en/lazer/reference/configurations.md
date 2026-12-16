<script setup lang="ts">
import ConfigReference from '@theme/components/ConfigReference.vue';
import { data } from './configuration.data.ts';

const commitUrl = `https://github.com/g0v0-team/g0v0-server/commit/${data.definition.$commit}`;
</script>

# Configurations

This page lists all available configuration options in the `.env` file and their
descriptions.

::: warning Warning

In a production environment, be sure to change the default keys and passwords!

:::

:::tip Documentation Contributor Tip

This file is auto-generated, and any changes will be overwritten. If you want to
modify the translation, please edit `src/data/configuration/en.js`. Click the
"Edit this page on GitHub" link at the bottom left to jump directly to the
editing page of that file.

Last generated on <code>{{ data.definition.$timestamp }}</code> (commit:
<code><a :href="commitUrl">{{ data.definition.$commit }}</a></code>).

:::

<ConfigReference :definition="data.definition" :trans="data.trans" />
