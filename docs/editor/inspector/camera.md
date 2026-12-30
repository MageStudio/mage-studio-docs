# Camera

Select a camera entity to edit its settings in the inspector. The **Follow** tab makes the camera follow an entity while the game runs, so you can set up a side-scrolling or third-person view without writing a script.

## Follow

Follow only acts in the running game. In the editor viewport the camera stays where you put it, and the [camera preview](/editor/scene/viewport#camera-preview) shows the view the camera starts with.

| Field | Default | Unit | What it does |
|-------|---------|------|--------------|
| **Target** | none | entity | The entity to follow. Following is off until you pick one |
| **Offset** (X, Y, Z) | filled in from the camera's position | units | Where the camera sits relative to the target |
| **Look at height** | 0 | units | How far above the target's position the camera looks. Can be negative |
| **Follow speed sideways** | 5 | per second | How quickly the camera catches up with the target sideways and in depth. Minimum 0.1 |
| **Follow speed up and down** | 3 | per second | How quickly the camera catches up with the target vertically. Minimum 0.1 |
| **Look ahead** | 2 | units | How far ahead of the target the camera looks, in the direction the target last moved sideways. Minimum 0 |
| **Keep this width in view** | 0 (off) | units | The width of the scene to keep visible. Minimum 0 |
| **Nearest** | 11.5 | units | The closest the camera may come to the look-at point when a width is set. Minimum 1 |
| **Farthest** | 22 | units | The furthest the camera may move from the look-at point when a width is set. Minimum 1 |

A higher follow speed catches up faster.

### Target

Pick the target with the entity field. The target is remembered by the entity itself, not by its name, so renaming it does not break the link.

If the target is deleted, or can't be found when the level runs, the camera stays where it last was and a warning is written to the browser console. The Follow settings are kept, so picking a new target resumes following.

### Offset

Offset is where the camera sits relative to the target. You can type the three values, or leave them empty:

- When you pick a target and Offset is empty, the editor fills it in from the camera's current distance from that target, so the view you see in the viewport is the view the game starts with.
- If the camera and the target are almost in the same place (closer than 1 unit), a default offset of `0, 3.45, 11.5` is used instead.
- If the camera is never given an offset, the engine fills it in the first time it follows.

### Keep this width in view

With a width set, the camera moves nearer or further so that this much of the scene is visible across the screen. This is useful when the game is played on screens with different shapes: a narrow phone screen would otherwise show less of the level than a wide monitor.

- **Nearest** and **Farthest** limit how far the camera may move. They only apply when a width is set.
- If **Nearest** is larger than **Farthest**, **Farthest** wins and the inspector shows a warning.
- The small camera preview in the viewport can't show how this looks on a narrow phone screen. Check it by playing the game on a narrow screen.

::: warning
While a camera follows a target, the [Set Camera Position and Set Camera Look At nodes](/editor/scripting/visual-scripts#camera-nodes) have no effect on it. Use Set Camera Target to stop following first.
:::

Follow can also be turned on, changed or stopped from a script: see the [engine camera page](/engine/advanced/core/camera#following-an-entity).
