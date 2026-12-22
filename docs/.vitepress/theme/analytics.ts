// PostHog setup, consent handling and Google Analytics loading. Browser only.
// The homepage and the editor share this behaviour, so keep the options in step with them.
import { readonly, ref } from "vue";
import type { PostHog } from "posthog-js";

const GA_ID = "G-434GQWY0J2";

const SECRET_PARAMS = "access_token|id_token|refresh_token|code|state";
const PLAIN_SECRET = new RegExp(`([?&#](?:${SECRET_PARAMS})=)[^&#\\s"']*`, "gi");
// The same parameters inside a URL that is itself encoded in another URL, such as a redirect target.
const ENCODED_SECRET = new RegExp(
  `((?:%3F|%26|%23)(?:${SECRET_PARAMS})%3D)(?:(?!%26|%23)[^&#\\s"'])*`,
  "gi",
);
// A published game's host is named after its project, and reaches us as a referrer.
// Percent escapes before the name, as in an encoded redirect target, are kept.
const PLAY_HOST = /((?:%[0-9a-f]{2})*)[a-z0-9-]+\.play\.mage\.studio/gi;

// Empties the secret values and published game names in every string, however deeply it is nested.
const scrubUrls = <T>(value: T): T => {
  if (typeof value === "string") {
    return value
      .replace(PLAIN_SECRET, "$1")
      .replace(ENCODED_SECRET, "$1")
      .replace(PLAY_HOST, "$1play.mage.studio") as T;
  }
  if (Array.isArray(value)) return value.map(scrubUrls) as T;
  // Plain objects only: an event also carries a Date, which must stay a Date.
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, scrubUrls(item)]),
    ) as T;
  }
  return value;
};

// Every value is non-empty: empty strings are not copied to the cross-subdomain cookie,
// and a later page would then fill the gap with its own value.
const readFirstTouch = () => {
  const params = new URLSearchParams(window.location.search);
  return scrubUrls({
    first_referrer: document.referrer || "$direct",
    first_utm_source: params.get("utm_source") || "(none)",
    first_utm_medium: params.get("utm_medium") || "(none)",
    first_utm_campaign: params.get("utm_campaign") || "(none)",
    // Capped because the value goes into a cookie.
    first_landing_url: window.location.href.slice(0, 1024),
  });
};

// PostHog and Google Analytics read the page address and the referrer themselves, so both are
// cleaned before either script can see them.
const hideSecrets = () => {
  const { href } = window.location;
  const cleanHref = scrubUrls(href);
  if (cleanHref !== href) window.history.replaceState(window.history.state, "", cleanHref);
  // The referrer cannot be rewritten, so this document's getter is shadowed instead.
  const { referrer } = document;
  const cleanReferrer = scrubUrls(referrer);
  if (cleanReferrer !== referrer) {
    Object.defineProperty(document, "referrer", { configurable: true, get: () => cleanReferrer });
  }
};

// Cookies on this host and on the shared parent domain.
const deleteCookies = (...prefixes: string[]) => {
  const { hostname } = window.location;
  const domains = ["", hostname, `.${hostname}`, ".mage.studio"];
  document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0].trim())
    .filter((name) => prefixes.some((prefix) => name.startsWith(prefix)))
    .forEach((name) => {
      domains.forEach((domain) => {
        const scope = domain ? `; domain=${domain}` : "";
        document.cookie = `${name}=; Max-Age=0; path=/${scope}`;
      });
    });
};

type GtagWindow = Window & { dataLayer?: unknown[] } & Record<string, unknown>;

let gaLoaded = false;

const loadGoogleAnalytics = () => {
  const page = window as unknown as GtagWindow;
  if (gaLoaded) return;
  gaLoaded = true;
  hideSecrets();

  const dataLayer = (page.dataLayer = page.dataLayer || []);
  function gtag(..._args: unknown[]) {
    // gtag.js only accepts the arguments object, not an array.
    dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", GA_ID);

  // A Reject earlier on this page turned GA4 off.
  page[`ga-disable-${GA_ID}`] = false;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
};

export type ConsentStatus = "granted" | "denied" | "pending";

// All false or empty during the server render, so the built HTML has no banner.
const enabled = ref(false);
const status = ref<ConsentStatus>("pending");
const open = ref(false);
// Counts clicks on "Privacy choices", so that each one moves focus to the banner.
const reopened = ref(0);
// The "Privacy choices" button that reopened the banner, if any.
let opener: HTMLElement | null = null;

let client: PostHog | undefined;
let firstTouch: ReturnType<typeof readFirstTouch>;
let started = false;

export const consent = {
  enabled: readonly(enabled),
  status: readonly(status),
  open: readonly(open),
  reopened: readonly(reopened),
};

export const openChoices = (from: HTMLElement) => {
  // The choice may have changed on another Mage Studio site since this page loaded.
  if (client) status.value = client.get_explicit_consent_status();
  opener = from;
  open.value = true;
  reopened.value += 1;
};

export const closeChoices = () => {
  open.value = false;
  opener?.focus();
  opener = null;
};

export const accept = () => {
  if (!client) return;
  client.opt_in_capturing();
  // After opting in, because opting in clears earlier properties.
  client.register_once(firstTouch);
  loadGoogleAnalytics();
  status.value = "granted";
  closeChoices();
};

export const reject = () => {
  if (!client) return;
  client.opt_out_capturing();
  // Stops a loaded GA4 from writing its cookies again before the page reloads.
  (window as unknown as GtagWindow)[`ga-disable-${GA_ID}`] = true;
  deleteCookies("ph_", "_ga");
  // The SDK leaves its tab and window IDs behind in sessionStorage.
  Object.keys(window.sessionStorage)
    .filter((name) => name.startsWith("ph_"))
    .forEach((name) => window.sessionStorage.removeItem(name));
  status.value = "denied";
  closeChoices();
  // A loaded script cannot be removed, so only a reload stops it.
  if (gaLoaded) window.location.reload();
};

// Does nothing when the build has no key.
export const initAnalytics = async () => {
  const key: string | undefined = import.meta.env.VITE_POSTHOG_KEY;
  if (!key || started) return;
  started = true;

  // Read before anything else runs, and kept in memory until consent is given.
  firstTouch = readFirstTouch();
  hideSecrets();
  const { default: posthog } = await import("posthog-js");

  posthog.init(key, {
    api_host: "https://eu.i.posthog.com",
    ui_host: "https://eu.posthog.com",
    cookieless_mode: "on_reject",
    opt_out_capturing_by_default: true,
    consent_persistence_name: "mage_consent",
    opt_out_capturing_persistence_type: "cookie",
    cross_subdomain_cookie: true,
    persistence: "localStorage+cookie",
    cookie_persisted_properties: Object.keys(firstTouch),
    // The site navigates without reloading the page.
    capture_pageview: "history_change",
    autocapture: true,
    disable_session_recording: true,
    capture_heatmaps: false,
    disable_surveys: true,
    advanced_disable_flags: true,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    before_send: (event) => {
      if (!event) return event;
      // Set here, not with register(), so it is also on events sent without consent.
      event.properties.app = "docs";
      return scrubUrls(event);
    },
  });
  client = posthog;

  status.value = posthog.get_explicit_consent_status();
  if (status.value === "granted") {
    loadGoogleAnalytics();
  } else {
    // Left over from before consent was asked for, or from a Reject on another Mage Studio site.
    deleteCookies("_ga");
  }
  enabled.value = true;
  if (status.value === "pending") open.value = true;
};
