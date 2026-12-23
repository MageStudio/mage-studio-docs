import { h } from "vue";
import DefaultTheme from "vitepress/theme";
import "./custom.css";

// The default 404 layout has a single "take me home" link. Replace it with
// links to the home page, the Engine docs and the Editor docs.
export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      "not-found": () =>
        h("div", { class: "not-found" }, [
          h("p", { class: "code" }, "404"),
          h("h1", { class: "title" }, "Page not found"),
          h("div", { class: "divider" }),
          h(
            "blockquote",
            { class: "quote" },
            "The page you are looking for does not exist.",
          ),
          h("nav", { class: "links" }, [
            h("a", { href: "/" }, "Home"),
            h("a", { href: "/engine/" }, "Engine docs"),
            h("a", { href: "/editor/" }, "Editor docs"),
          ]),
        ]),
    }),
};
