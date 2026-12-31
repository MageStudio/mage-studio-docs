import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitepress";
import llmstxt from "vitepress-plugin-llms";

const SITE_URL = "https://docs.mage.studio";
const SITE_NAME = "Mage Studio Docs";
const SITE_DESCRIPTION =
  "Mage Studio is a 3D game editor that runs in your browser.";
const OG_IMAGE = "https://mage.studio/og-image.png";
const MAX_DESCRIPTION = 160;

const docsDir = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Turns a snippet of Markdown into plain text. */
const toPlainText = (md: string): string =>
  md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();

const truncate = (text: string, max = MAX_DESCRIPTION): string => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length).replace(/[\s.,;:]+$/, "")}…`;
};

/** First prose paragraph of a Markdown file, as plain text ("" if none). */
const firstParagraph = (content: string): string => {
  const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  let inFence = false;
  let inBlock = false;
  let inTag = false;
  let lines: string[] = [];
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (inTag) {
      if (/<\/(style|script)>/.test(line)) inTag = false;
      continue;
    }
    if (/^<(style|script)\b/.test(line)) {
      inTag = !/<\/(style|script)>/.test(line);
      continue;
    }
    if (/^:::/.test(line)) {
      inBlock = !inBlock && /^:::\s*\w/.test(line);
      if (lines.length) break;
      continue;
    }
    if (inBlock) continue;
    if (!line) {
      if (lines.length) break;
      continue;
    }
    if (/^(#|<|\||>|[-*+]\s|\d+\.\s|-{3,}$)/.test(line)) {
      if (lines.length) break;
      continue;
    }
    lines.push(line);
  }
  return toPlainText(lines.join(" "));
};

const canonicalUrl = (relativePath: string): string => {
  const path = relativePath
    .replace(/(^|\/)index\.md$/, "$1")
    .replace(/\.md$/, "");
  return `${SITE_URL}/${path}`;
};

/** Question/answer pairs from docs/faq.md ("## Question" headings). */
const readFaq = (): { question: string; answer: string }[] => {
  const source = readFileSync(join(docsDir, "faq.md"), "utf-8");
  return source
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [heading, ...rest] = section.split(/\r?\n/);
      return {
        question: toPlainText(heading),
        answer: toPlainText(rest.join("\n")),
      };
    })
    .filter((qa) => qa.question && qa.answer);
};

const jsonLd = (data: unknown) => [
  "script",
  { type: "application/ld+json" },
  JSON.stringify(data).replace(/</g, "\\u003c"),
];

export default defineConfig({
  title: SITE_NAME,
  titleTemplate: ":title | Mage Studio Docs",
  description: SITE_DESCRIPTION,
  cleanUrls: true,
  lastUpdated: true,

  sitemap: {
    hostname: SITE_URL,
    transformItems: (items) => items.filter((item) => !/(^|\/)404$/.test(item.url)),
  },

  vite: {
    plugins: [llmstxt({ domain: SITE_URL })],
  },

  transformPageData(pageData) {
    pageData.frontmatter ??= {};
    if (!pageData.frontmatter.description) {
      const fromBody =
        pageData.frontmatter.layout === "home"
          ? ""
          : firstParagraph(
              readFileSync(join(docsDir, pageData.relativePath), "utf-8"),
            );
      pageData.frontmatter.description = fromBody
        ? truncate(fromBody)
        : SITE_DESCRIPTION;
    }
    pageData.description = pageData.frontmatter.description;
    if (pageData.relativePath === "index.md" && !pageData.frontmatter.title) {
      pageData.frontmatter.title = SITE_NAME;
      pageData.title = SITE_NAME;
      pageData.titleTemplate = false;
    }
  },

  transformHead({ pageData, title, description }) {
    const url = canonicalUrl(pageData.relativePath);
    const pageTitle = pageData.relativePath === "index.md" ? SITE_NAME : title;
    const tags: any[] = [
      ["link", { rel: "canonical", href: url }],
      ["meta", { property: "og:type", content: "website" }],
      ["meta", { property: "og:site_name", content: SITE_NAME }],
      ["meta", { property: "og:title", content: pageTitle }],
      ["meta", { property: "og:description", content: description }],
      ["meta", { property: "og:url", content: url }],
      ["meta", { property: "og:image", content: OG_IMAGE }],
      ["meta", { name: "twitter:card", content: "summary_large_image" }],
      ["meta", { name: "twitter:title", content: pageTitle }],
      ["meta", { name: "twitter:description", content: description }],
      ["meta", { name: "twitter:image", content: OG_IMAGE }],
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION,
      }),
    ];
    if (pageData.relativePath === "faq.md") {
      tags.push(
        jsonLd({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: readFaq().map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }),
      );
    }
    return tags;
  },

  head: [
    ["link", { rel: "icon", href: "/favicon.ico", sizes: "any" }],
    ["link", { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
    ["link", { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }],
    ["link", { rel: "manifest", href: "/site.webmanifest" }],
    ["meta", { name: "theme-color", content: "#0B1220" }],
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
    [
      "link",
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
    ],
    [
      "link",
      {
        href: "https://fonts.googleapis.com/css2?family=Leckerli+One&family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap",
        rel: "stylesheet",
      },
    ],
  ],

  themeConfig: {
    logo: "/img/logo.png",
    siteTitle: "mage",

    nav: [
      { text: "Engine", link: "/engine/" },
      { text: "Editor", link: "/editor/" },
      { text: "FAQ", link: "/faq" },
      { text: "GitHub", link: "https://github.com/MageStudio/Mage" },
      { text: "mage.studio", link: "https://mage.studio" },
      { text: "Open editor", link: "https://editor.mage.studio" },
    ],

    sidebar: {
      "/engine/": [
        {
          text: "Getting Started",
          collapsed: false,
          items: [
            {
              text: "1. Install",
              link: "/engine/getting-started/installing-mage-engine",
            },
            {
              text: "2. Project Setup",
              link: "/engine/getting-started/setting-up-your-project",
            },
            {
              text: "3. Creating the first Level",
              link: "/engine/getting-started/creating-first-level",
            },
            {
              text: "4. Hello Cube",
              link: "/engine/getting-started/hello-cube",
            },
            { text: "5. Camera", link: "/engine/getting-started/camera" },
            { text: "6. Scripts", link: "/engine/getting-started/scripts" },
            {
              text: "7. Handling Input",
              link: "/engine/getting-started/handling-input",
            },
            {
              text: "8. Applying Textures",
              link: "/engine/getting-started/applying-textures",
            },
            {
              text: "9. Lights and Skybox",
              link: "/engine/getting-started/lights_and_skybox",
            },
            { text: "10. Physics", link: "/engine/getting-started/physics" },
            {
              text: "11. Driving Around",
              link: "/engine/getting-started/driving_around",
            },
            { text: "12. UI", link: "/engine/getting-started/ui" },
            { text: "13. The End?", link: "/engine/getting-started/the_end" },
          ],
        },
        {
          text: "Advanced",
          collapsed: false,
          items: [
            { text: "Configuration", link: "/engine/advanced/configuration" },
            {
              text: "Core",
              collapsed: true,
              items: [
                { text: "Level", link: "/engine/advanced/core/level" },
                { text: "Entity", link: "/engine/advanced/core/entity" },
                { text: "Element", link: "/engine/advanced/core/element" },
                { text: "Stats", link: "/engine/advanced/core/stats" },
                {
                  text: "Base Elements",
                  collapsed: true,
                  items: [
                    { text: "Cube", link: "/engine/advanced/core/base/cube" },
                    { text: "Box", link: "/engine/advanced/core/base/box" },
                    {
                      text: "Sphere",
                      link: "/engine/advanced/core/base/sphere",
                    },
                    {
                      text: "Cylinder",
                      link: "/engine/advanced/core/base/cylinder",
                    },
                    { text: "Plane", link: "/engine/advanced/core/base/plane" },
                    { text: "Line", link: "/engine/advanced/core/base/line" },
                    {
                      text: "CurvedLine",
                      link: "/engine/advanced/core/base/curvedline",
                    },
                    { text: "Grid", link: "/engine/advanced/core/base/grid" },
                    {
                      text: "Sprite",
                      link: "/engine/advanced/core/base/sprite",
                    },
                    {
                      text: "AnimatedSprite",
                      link: "/engine/advanced/core/base/animatedsprite",
                    },
                  ],
                },
              ],
            },
            {
              text: "Input",
              collapsed: true,
              items: [
                { text: "Mouse", link: "/engine/advanced/input/mouse" },
                { text: "Keyboard", link: "/engine/advanced/input/keyboard" },
                { text: "Gamepad", link: "/engine/advanced/input/gamepad" },
                { text: "Mobile", link: "/engine/advanced/input/mobile" },
              ],
            },
            { text: "UI", link: "/engine/advanced/ui" },
            {
              text: "State Management",
              link: "/engine/advanced/state_management",
            },
            {
              text: "Lights",
              collapsed: true,
              items: [
                {
                  text: "AmbientLight",
                  link: "/engine/advanced/lights/ambientlight",
                },
                { text: "SunLight", link: "/engine/advanced/lights/sunlight" },
                {
                  text: "HemisphereLight",
                  link: "/engine/advanced/lights/hemispherelight",
                },
                {
                  text: "PointLight",
                  link: "/engine/advanced/lights/pointlight",
                },
              ],
            },
            {
              text: "Assets",
              collapsed: true,
              items: [
                {
                  text: "Loading Assets",
                  link: "/engine/advanced/assets/loading",
                },
                { text: "Audio", link: "/engine/advanced/assets/audio" },
                {
                  text: "Images and Textures",
                  link: "/engine/advanced/assets/images_and_textures",
                },
                { text: "Models", link: "/engine/advanced/assets/models" },
                { text: "Video", link: "/engine/advanced/assets/video" },
              ],
            },
            {
              text: "Controls",
              collapsed: true,
              items: [
                {
                  text: "First Person",
                  link: "/engine/advanced/controls/first",
                },
                {
                  text: "Third Person",
                  link: "/engine/advanced/controls/third",
                },
                { text: "Orbit", link: "/engine/advanced/controls/orbit" },
                {
                  text: "Transform",
                  link: "/engine/advanced/controls/transform",
                },
                { text: "Fly", link: "/engine/advanced/controls/fly" },
              ],
            },
            {
              text: "Scripting",
              collapsed: true,
              items: [
                { text: "Scripts", link: "/engine/advanced/scripting/scripts" },
                {
                  text: "Builtin Scripts",
                  collapsed: true,
                  items: [
                    {
                      text: "BaseCar",
                      link: "/engine/advanced/scripting/builtin/basecar",
                    },
                    {
                      text: "SmoothCarFollow",
                      link: "/engine/advanced/scripting/builtin/smoothcarfollow",
                    },
                    {
                      text: "Trails",
                      link: "/engine/advanced/scripting/builtin/trails",
                    },
                  ],
                },
              ],
            },
            {
              text: "Effects",
              collapsed: true,
              items: [
                {
                  text: "PostProcessing",
                  link: "/engine/advanced/effects/postprocessing",
                },
                {
                  text: "Particles",
                  link: "/engine/advanced/effects/particles",
                },
                {
                  text: "Scenery",
                  collapsed: true,
                  items: [
                    {
                      text: "Sky",
                      link: "/engine/advanced/effects/scenery/sky",
                    },
                  ],
                },
              ],
            },
            {
              text: "Utilities",
              collapsed: true,
              items: [
                { text: "Math", link: "/engine/utilities/math" },
                { text: "Features", link: "/engine/utilities/features" },
                { text: "Workers", link: "/engine/utilities/workers" },
              ],
            },
            { text: "Router", link: "/engine/advanced/router" },
            { text: "GameRunner", link: "/engine/advanced/gamerunner" },
            { text: "Animations", link: "/engine/advanced/animations" },
            { text: "State Machines", link: "/engine/advanced/state_machines" },
            { text: "Physics", link: "/engine/advanced/physics" },
            { text: "Bundling", link: "/engine/advanced/bundling" },
            { text: "Deploying", link: "/engine/advanced/deploy" },
          ],
        },
        {
          text: "Changelog",
          link: "/engine/changelog",
        },
      ],
      "/editor/": [
        {
          text: "Getting Started",
          collapsed: false,
          items: [
            { text: "Introduction", link: "/editor/" },
            {
              text: "Quick Start",
              link: "/editor/getting-started/quick-start",
            },
            {
              text: "Interface Overview",
              link: "/editor/getting-started/interface",
            },
            { text: "Projects", link: "/editor/getting-started/projects" },
            { text: "Levels", link: "/editor/getting-started/levels" },
          ],
        },
        {
          text: "Scene",
          collapsed: false,
          items: [
            { text: "3D Viewport", link: "/editor/scene/viewport" },
            { text: "Hierarchy", link: "/editor/scene/hierarchy" },
            { text: "Adding Elements", link: "/editor/scene/adding-elements" },
            { text: "Game Preview", link: "/editor/scene/preview" },
          ],
        },
        {
          text: "Inspector",
          collapsed: false,
          items: [
            { text: "Properties", link: "/editor/inspector/properties" },
            { text: "Materials", link: "/editor/inspector/materials" },
            { text: "Lights", link: "/editor/inspector/lights" },
            { text: "Camera", link: "/editor/inspector/camera" },
            { text: "Physics", link: "/editor/inspector/physics" },
          ],
        },
        {
          text: "Assets",
          collapsed: false,
          items: [
            { text: "Managing Assets", link: "/editor/assets/" },
          ],
        },
        {
          text: "Scripting",
          collapsed: false,
          items: [
            { text: "Text Scripts", link: "/editor/scripting/text-scripts" },
            {
              text: "Visual Scripts",
              link: "/editor/scripting/visual-scripts",
            },
            {
              text: "Starter Scripts",
              link: "/editor/scripting/starter-scripts",
            },
          ],
        },
        {
          text: "Build & Deploy",
          collapsed: false,
          items: [
            { text: "Building", link: "/editor/build-and-deploy/building" },
            { text: "Deploying", link: "/editor/build-and-deploy/deploying" },
            { text: "Downloading your game", link: "/editor/build-and-deploy/downloading" },
          ],
        },
        {
          text: "Changelog",
          link: "/editor/changelog",
        },
      ],
    },

    search: {
      provider: "local",
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/MageStudio/Mage" },
    ],

    footer: {
      copyright: "Copyright © 2026 Mage Studio",
    },
  },
});
