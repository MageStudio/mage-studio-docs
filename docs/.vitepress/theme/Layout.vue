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
    <!-- The default 404 has a single "take me home" link. Link the home page and both doc sets instead. -->
    <template #not-found>
      <div class="not-found">
        <p class="code">404</p>
        <h1 class="title">Page not found</h1>
        <div class="divider"></div>
        <blockquote class="quote">The page you are looking for does not exist.</blockquote>
        <nav class="links">
          <a href="/">Home</a>
          <a href="/engine/">Engine docs</a>
          <a href="/editor/">Editor docs</a>
        </nav>
      </div>
    </template>
    <template #layout-bottom>
      <PrivacyLinks v-if="!hasSidebar || page.isNotFound" class="privacy-links-footer" />
    </template>
  </Layout>
</template>
