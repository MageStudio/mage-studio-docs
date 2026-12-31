# UI

Mage uses [inferno](https://infernojs.org/) as UI library. Why? Because it's fast, uses React-like API, and the entire library is about `7.9kb (minified + gzipped)`, while the couple React + ReactDom is around `38.5kb (minified + gzipped)`. For more informations, have a look on Bundlephobia for [inferno](https://bundlephobia.com/result?p=inferno@7.4.2), [react](https://bundlephobia.com/result?p=react@16.13.1) and [react-dom](https://bundlephobia.com/result?p=react-dom@16.13.1).

## Creating your first UI element

The purpose of this page is not to explain how to craft a beautiful UI, but to help you getting started on how to integrate Inferno with Mage.

You can create a sample UI by creating a new module like so:

```js
import { Component } from 'inferno';

export default class UI extends Component {

    constructor(props) {
        super(props);
    }

    render() {
        return (
            <div>
                <h1>{this.props.title}</h1>
            </div>
        )
    }
}
```

Or, if you prefer being functional:

```js
const UI = ({ title }) => (
    <div>
        <h1>{title}</h1>
    </div>
);

export default UI;
```

The component you just created, `UI`, represents the root component of your application. From here, you are free to do as you please: you have full access to the engine and the redux store.

## Enabling UI

Your UI is automatically enabled when launching your application. What you need to is to define your root component inside the `config` Object received by Router at startup, like this:

```js
import UI from './ui';
import Level from './level';

const config = {
    ui: {
        root: UI
    },
    ...
}

window.addEventListener('load', () => {
    Router.on('/', Level);
    Router.start(config, {});
})
```

This is what you need to know to get started. For more detailed informations, you can follow the guide on how to connect your component to the Redux store [here](/engine/advanced/state_management.md).

## HUD buttons

Besides Inferno, Mage has a built-in HUD: a layer of labels, buttons and text inputs drawn over the game, created with the `UI` export. This section covers holding a button down and showing widgets by device. For the rest of the HUD API, see the [changelog](/engine/changelog).

### Press and release

A button reports `click` when the finger or mouse button comes back up. For controls that act while held, listen to `press` and `release`, or ask `isPressed()`:

- `button.on("press", fn)` runs when the button goes down.
- `button.on("release", fn)` runs once when the last finger or mouse button comes off. It also runs when the pointer leaves the button, the touch is cancelled, the button is hidden or removed, the page becomes hidden, or the window loses focus.
- `button.isPressed()` returns `true` while the button is held.
- `button.off("press", fn)` and `button.off("release", fn)` remove a listener.

Mouse and touch behave the same. Enter or Space on a focused button counts as a press. Two buttons can be held at once, one per finger. A pointer that slides off a button and back on does not press it again; it needs a new touch. Listeners run even if the game is paused, and `click` is unchanged.

Text inputs have no press and release: `on("press")` and `on("release")` throw an error on an input, and `isPressed()` always returns `false`. The first time a button uses press, release or `isPressed()`, the engine stops it from selecting text, opening a context menu or scrolling and zooming the page while it is held.

### Showing widgets by device

A widget definition accepts `showOn`:

| Value | The widget shows |
|-------|------------------|
| `"all"` (default) | Everywhere |
| `"touch"` | Only on touch devices |
| `"no-touch"` | Only when the device is not a touch device |

An unknown value logs a warning and falls back to `"all"`. `show()` and `hide()` still work, but `show()` can't reveal a widget that `showOn` excludes. `UI.isTouchDevice()` returns `true` when the main pointer is a finger (`(pointer: coarse)`); it is read when called, and a laptop with a touchscreen returns `false`.

### Example

```js
import { UI } from "mage-engine";

UI.create({ name: "run", type: "button", text: ">", anchor: "bottom-right", showOn: "touch" });

const run = UI.get("run");
let running = false;

run.on("press", () => { running = true; });
run.on("release", () => { running = false; });

// Later, for example in a level's update: run.isPressed() is true while held.
console.log(UI.isTouchDevice(), run.isPressed(), running);
```

## Loading screens

When loading a level, you are responsible to render a loading screen. You can use your existing UI structure for this purpose.

As explained in the [state management page](/engine/advanced/state_management.md), Mage will dispatch actions for your UI as well. In particular, it will update the `ui` entry of the store, allowing you to detect when the loading screen should be visible and when it's safe to remove it.

The following example assumes you have a basic understanding of how Redux works and how you can connect your components to the store. This means your root component can look like something like this:

```javascript
import { connect } from 'mage-engine';

const RootComponent = ({ loadingScreenVisible }) => (
    loadingScreenVisible ? 
        <span>loading...</span> : 
        <MainMenu/>
);

const mapStateToProps = (state) => {
    const { ui } = state;

    return {
        loadingScreenVisible: ui.loadingScreenVisible
    };
}

export default connect(mapStateToProps)(RootComponent);
```

