# Camera

The scene camera is the camera that renders your level. Get it with `Scene.getCamera()`. Since `v4.3.0` it can follow an entity and shake the view.

```js
import { Scene } from "mage-engine";

const camera = Scene.getCamera();
```

## Following an entity

A camera that follows an entity keeps a fixed offset from it, eases towards it as it moves and looks slightly ahead of it. Follow only acts on the scene camera.

```js
camera.setFollow({
    target: { uuid: player.uuid(), name: player.getName() },
    offset: { x: 0, y: 3.45, z: 11.5 },
    lookAhead: 2,
});
```

### `setFollow(settings)`

Replaces the follow settings. Missing or invalid values become their defaults, and numbers below their minimum are raised to it. Pass `null` to remove the settings.

| Setting | Default | Minimum | Description |
|---------|---------|---------|-------------|
| `target` | `null` | | `{ uuid, name }` of the entity to follow. Following only happens when a target is set |
| `offset` | `null` | | `{ x, y, z }` position of the camera relative to the target. `null` means the camera's current distance from the target |
| `lookAtHeight` | `0` | | Units above the target that the camera looks at |
| `speedSideways` | `5` | `0.1` | Catch-up speed sideways and in depth |
| `speedUpDown` | `3` | `0.1` | Catch-up speed vertically |
| `lookAhead` | `2` | `0` | Units ahead of the target, in the direction it last moved sideways |
| `keepWidth` | `0` | `0` | Width in units to keep visible at the look-at point. `0` turns it off |
| `nearest` | `11.5` | `1` | Closest distance from the look-at point when `keepWidth` is set |
| `farthest` | `22` | `1` | Furthest distance from the look-at point when `keepWidth` is set. It wins if `nearest` is larger |

### `getFollow()`

Returns a copy of the follow settings, with defaults filled in, or `null` when none were set.

### `isFollowing()`

Returns `true` when a target is set.

### `setFollowTarget(entity)`

Follows `entity` and keeps the other settings. If the settings have no `offset`, the camera's current distance from the entity becomes the offset. Calling it without an entity, or with one that has no body, stops following.

### `stopFollowing()`

Stops following and leaves the camera where it is. The other settings are kept, so `setFollowTarget` can resume later.

### `getFollowView({ aspect })`

Returns the `{ position, lookAt }` the camera has at the start of the level, with the target where it is now, or `null` when there is no target to look at. `aspect` defaults to the camera's own aspect ratio; pass another one to see the view for a different screen shape.

```js
const view = camera.getFollowView({ aspect: 9 / 16 });
```

If the target can't be found while the level runs, the camera stays in place and a warning is logged.

## Shaking the view

### `shake(strength, seconds)`

Shakes what is drawn. `strength` is the largest displacement in world units, along the camera's own right and up axes, and fades to 0 over `seconds`. The camera's own position is not changed.

```js
camera.shake(0.5, 0.4);
```

- A new shake replaces the current one only if it is stronger than what remains of it; a weaker one is ignored.
- Invalid values (negative, zero or not a number) do nothing.
- The shake is skipped when the player prefers reduced motion (the `prefers-reduced-motion: reduce` setting of their device).
