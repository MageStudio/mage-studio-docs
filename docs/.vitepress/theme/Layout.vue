<script setup lang="ts">
import { onMounted } from "vue";
import { useData } from "vitepress";
import DefaultTheme, { useSidebar } from "vitepress/theme";
import { initAnalytics } from "./analytics";
import ConsentBanner from "./ConsentBanner.vue";
import PrivacyLinks from "./PrivacyLinks.vue";

const { Layout } = DefaultTheme;
const { page } = useData();
const { hasSidebar } = useSidebar();

// After mount, so the first client render matches the server one.
onMounted(initAnalytics);
</script>

<template>
  <Layout>
    <!-- First in the page, so keyboard users reach the banner early. -->
    <template #layout-top>
      <ConsentBanner />
    </template>
    <!-- The default footer is hidden beside a sidebar, so the links go below the content there. -->
    <template #doc-after>
      <PrivacyLinks v-if="hasSidebar" />
    </template>
    <template #layout-bottom>
      <PrivacyLinks v-if="!hasSidebar || page.isNotFound" class="privacy-links-footer" />
    </template>
  </Layout>
</template>
