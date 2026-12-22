<script setup lang="ts">
import { consent, openChoices } from "./analytics";

const reopen = (event: MouseEvent) => openChoices(event.currentTarget as HTMLElement);
</script>

<template>
  <div class="privacy-links">
    <button v-if="consent.enabled.value" type="button" @click="reopen">Privacy choices</button>
    <a href="https://mage.studio/privacy">Privacy</a>
  </div>
</template>
