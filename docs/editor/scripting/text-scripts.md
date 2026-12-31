---
description: "Write game logic in JavaScript with the editor's built-in code editor. Scripts extend the engine's BaseScript class and attach to entities."
---

# Text Scripts

Text scripts let you write game logic in JavaScript using a built-in code editor. Scripts extend the Mage Engine's `BaseScript` class and are attached to entities to control their behavior.

## Code Editor

The text script editor is powered by CodeMirror and provides:

- **Syntax highlighting** for JavaScript/JSX
- **Auto-save** — Scripts are saved automatically a couple of seconds after you stop typing, with a brief "Saved" indicator
- **Keyboard shortcut** — `Cmd+S` (Mac) or `Ctrl+S` (Windows/Linux) to save manually

## Creating Text Scripts

Text scripts are created by uploading a JavaScript file:

1. Open the **Scripts** tab in the assets panel
2. Drag and drop a `.js` file, or use the upload button
3. The script appears in the scripts list and is ready to be attached to an entity

## Script Structure

A text script extends `BaseScript` from the Mage Engine:

```javascript
import { BaseScript } from 'mage-engine';

export default class MyScript extends BaseScript {
    start(entity) {
        // Called when the script is first attached
        this.entity = entity;
    }

    update(dt) {
        // Called every frame
        // dt = delta time since last frame
        this.entity.translate({ x: dt * 5, y: 0, z: 0 });
    }

    onDispose() {
        // Called when the entity or script is removed
    }
}
```

### Lifecycle Methods

| Method | Description |
|--------|-------------|
| `start(entity)` | Called once when the script is initialized. Receives the entity the script is attached to |
| `update(dt)` | Called every frame. `dt` is the delta time in seconds since the last frame |
| `onDispose()` | Called when the script or its entity is disposed |

## Trigger Events

An entity with **Trigger** turned on in its [Physics tab](/editor/inspector/physics#triggers) dispatches an event when something enters it and another when something leaves. This is the code version of the On Enter and On Leave nodes:

```javascript
import { BaseScript, PHYSICS_EVENTS } from 'mage-engine';

export default class Checkpoint extends BaseScript {
    start(entity) {
        this.entity = entity;

        this.onEnter = ({ data }) => {
            // data.other is the entity that came in (null if it was destroyed)
            if (data.other && data.other.hasTag('player')) {
                console.log('checkpoint reached');
            }
        };
        this.onLeave = ({ data }) => console.log('left', data.otherUuid);

        entity.addEventListener(PHYSICS_EVENTS.ELEMENT.TRIGGER.ENTER, this.onEnter);
        entity.addEventListener(PHYSICS_EVENTS.ELEMENT.TRIGGER.LEAVE, this.onLeave);
    }

    onDispose() {
        this.entity.removeEventListener(PHYSICS_EVENTS.ELEMENT.TRIGGER.ENTER, this.onEnter);
        this.entity.removeEventListener(PHYSICS_EVENTS.ELEMENT.TRIGGER.LEAVE, this.onLeave);
    }
}
```

`entity.isTrigger()` tells you whether the entity is a trigger. See [Triggers](/engine/advanced/physics#triggers) in the engine docs for what counts as entering and leaving.

## Attaching Scripts to Entities

1. Select an entity in the viewport or hierarchy
2. Open the **Scripts** tab in the inspector
3. Assign the script to the entity

At runtime, the script's `start()` method is called with the entity, and `update()` runs every frame.

::: tip
For a visual, code-free approach to scripting, see [Visual Scripts](/editor/scripting/visual-scripts).
:::
