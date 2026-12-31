<!-- The consent banner. It only draws and reports the choice; analytics.ts applies it. -->
<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { accept, closeChoices, consent, reject } from "./analytics";

const CHOICES: Record<string, string> = { granted: "Accepted", denied: "Rejected" };
// With no stored choice there is nothing to show, and closing would not answer.
const choice = computed(() => CHOICES[consent.status.value]);

const banner = ref<HTMLElement>();

// Keeps room at the bottom of the page so the card never hides the footer.
watch(banner, (element, _previous, onCleanup) => {
  if (!element) return;
  const observer = new ResizeObserver(() => {
    const height = element.offsetHeight;
    const page = document.documentElement;
    const atBottom = window.innerHeight + window.scrollY >= page.scrollHeight - 2;
    document.body.style.paddingBottom = height ? `${height + 32}px` : "";
    // A visitor already at the bottom, as after "Privacy choices", stays clear of the card.
    if (height && atBottom) window.scrollTo({ top: page.scrollHeight, behavior: "instant" });
  });
  observer.observe(element);
  onCleanup(() => observer.disconnect());
});

// Focus moves only when the visitor reopens the banner, never on page load.
watch(consent.reopened, async () => {
  // A hidden element cannot take focus, so wait until the banner is shown.
  await nextTick();
  banner.value?.focus();
});

const onEscape = () => {
  if (choice.value) closeChoices();
};
</script>

<template>
  <section
    v-if="consent.enabled.value"
    v-show="consent.open.value"
    ref="banner"
    class="consent"
    aria-label="Privacy choices"
    tabindex="-1"
    @keydown.esc="onEscape"
  >
    <p>
      We use PostHog, and Google Analytics on our docs, to see how Mage Studio is used. If you
      reject, we set no analytics cookies, but still count anonymous page views and clicks and
      record key actions in your account.
    </p>
    <p v-if="choice" class="consent-status">Your current choice: {{ choice }}.</p>
    <div class="consent-actions">
      <button type="button" class="consent-btn" @click="accept">Accept</button>
      <button type="button" class="consent-btn" @click="reject">Reject</button>
      <a class="consent-link" href="https://mage.studio/privacy">Privacy</a>
      <button v-if="choice" type="button" class="consent-close" @click="closeChoices">Close</button>
    </div>
  </section>
</template>
