---
description: Release notes for Mage Engine, the npm library behind Mage Studio, newest version first.
---

# Changelog

## minor: `v4.4.0` **Latest**

Sun shadows:
- `SunLight` shadows can follow the camera or an entity, so they stay sharp across a large level. New options `shadowFollow` (`"camera"`, `"entity"` or `"none"`, or `{ mode, target }`), `shadowArea` (width of the covered square, in units) and `shadowSoftness` (0 to 1)
- New methods `setShadowFollow`, `getShadowFollow`, `resetShadowFollow`, `setShadowArea`, `getShadowArea`, `setShadowSoftness`, `getShadowSoftness` and `isInShadowArea(box)`, plus `setShadowOutlineVisible` and `isShadowOutlineVisible` to outline the covered square
- `Lights.setShadowFocus(fn)` sets the point the square is centred on when following the camera, for tools that look from somewhere other than the camera
- Shadow edges no longer shimmer while the square moves. Suns made without the new options look as before
- See [SunLight](/engine/advanced/lights/sunlight#following-the-camera)

## minor: `v4.3.0`

Follow camera:
- The scene camera can follow an entity: `setFollow`, `getFollow`, `isFollowing`, `setFollowTarget`, `stopFollowing` and `getFollowView`
- `camera.shake(strength, seconds)` shakes the view, and is skipped when the player prefers reduced motion
- See [Camera](/engine/advanced/core/camera)

Triggers:
- The new `trigger` option on `enablePhysics()` turns a `BOX`, `SPHERE` or `MODEL_SHAPE` collider into an area that things pass through. It fires `PHYSICS_EVENTS.ELEMENT.TRIGGER.ENTER` and `LEAVE` once per visitor, with `data.other` and `data.otherUuid`
- New `isTrigger()` on elements, and `disablePhysics()` to switch an element's collider off (calling `enablePhysics()` with no arguments reuses the stored options). Disabling a trigger makes everything inside leave
- See [Triggers](/engine/advanced/physics#triggers)

Holdable HUD buttons:
- HUD widgets accept `on("press")` and `on("release")`, and have `isPressed()`. Release also runs when the pointer slides off, the touch is cancelled, the button is hidden or the window loses focus. Text inputs don't support them. `click` is unchanged
- Widget definitions take `showOn`: `"all"` (default), `"touch"` or `"no-touch"`, and `UI.isTouchDevice()` tells you whether the main pointer is a finger
- A button that uses press or release no longer selects text, opens a context menu or scrolls and zooms the page while held

Player physics:
- A player body's state accepts `jumpCut`: a number that multiplies a rising speed once (for a short hop when the jump button is let go early), or `{ above, factor }` to cut only a speed above a limit. A pending `jump` or `jumpCut` survives until the next physics step

Particles:
- New **Burst** effect (`PARTICLES.BURST`): short bursts of coloured pieces with `color`, `amount`, `force`, `fall`, `lifetime`, `size` and `autoEmit` options. Up to 10 bursts per effect show at once, and one effect costs a single draw call however many pieces are alive. See [Burst Effect](/engine/advanced/effects/particles#burst-effect)
- Every particle effect now has `play({ position })` and `stop()`. `position` is an optional world position. See [Playing and Stopping](/engine/advanced/effects/particles#playing-and-stopping)

Player readings and platformer controls:
- **Two readings are corrected in every project.** `getPhysicsState("grounded")` on a `PLAYER` body is now `true` only while something is under the player, moving platforms included. Before, it meant "vertical speed under 0.5", which is also true for an instant at the top of a jump. `getLinearVelocity()` on an element with physics now returns the body's real speed from the simulation, not the last speed a script set. Third-person jumping uses the new `grounded`, so a character can no longer jump again at the top of a jump
- New player body state options `stopAtWalls` and `jumpSetsVelocity` (and `jumpCut`, below), all off unless set, so existing games play as before. See [Physics](/engine/advanced/physics#player-characters)

Entity movements:
- `goTo`, `rotateTo`, `scaleTo` and `fadeTo` now take an options object as their third argument, `{ easing, onComplete }`, and `onComplete` is called once the movement reaches its target
- A newer movement of the same kind on an entity now stops the previous one, so two `goTo` calls no longer fight each other. The stopped movement does not call `onComplete`, but its promise still resolves
- The entity page now documents the third argument as an options object; it was listed as `easing`. See [Movement options](/engine/advanced/core/entity#movement-options)

Sounds:
- `sound.play` takes an options object, `{ volume, loop, pitch, mode, delay, ramp }`. A missing key means the sound's own value. `mode: "overlap"` adds a copy on top of the playing ones, up to 8 at once; the default `"restart"` starts again. The older `play(volume, delay, ramp)` form still works
- New `pause()`, which a later `play` continues from, and `stop()` goes back to the start. New `setSource`, `setLoop` and `setAutoplay`, and `setVolume` takes 0 to 1 and is kept for later plays
- **Default volumes went down**: the master volume now starts at `1` (it was `2`) and a sound's own volume at `1` (it was `5`). Existing games may sound quieter; raise the volume where you need it
- Browsers block sound until the first tap or key press: one-shot sounds asked for before it are skipped and looping ones start at it. Sounds also pause with the game
- New `Audio.setEditMode(boolean)`: while on, no sound starts
- The audio page now documents these, with the right imports, and no longer lists methods the engine does not have. See [Audio](/engine/advanced/assets/audio)

## patch: `v4.2.2`

Build fix for the physics worker:
- `dist/mage.js` published in `v4.2.0` and `v4.2.1` still contained an unresolved `worker:` import, which broke bundlers that consume the package. The physics worker is bundled into `dist/mage.js` again; upgrade from those two versions
- The bundled examples now load `ammo.js` from the right path
- The engine build now fails on unresolved imports, so this can't ship again

## patch: `v4.2.1`

Smaller package:
- The package now ships a single bundled type file, `dist/mage.d.ts`, instead of one declaration file per module (the package had grown to 189 files). Editors pick it up automatically through the `types` field
- Working on the engine repository itself now requires Node 24 or newer. Using the published package is unaffected

## minor: `v4.2.0`

TypeScript:
- Mage Engine is now written in TypeScript and ships type declarations, so imports from `mage-engine` get autocompletion and type checking in TypeScript projects and in editors that read types
- No change to the runtime API

## patch: `v4.1.2`

- `GameRunner.restart()` now brings `Input` back: keyboard, mouse and gamepad were disabled by the disposal of the old level and scripts in the restarted level found `Input.keyboard` undefined. `Input` is re-enabled with its previous options

## patch: `v4.1.1`

Physics fixes:
- Moving or rotating a physics-enabled child of a compound body now updates its collider in place. Before, each change rebuilt the whole compound, which was very costly for an animated child and could feed a stale rotation into the new body. Changing a child's scale still rebuilds the compound
- The physics worker now resolves its host against the page URL, so an empty or root-relative assets base URL (such as the one used by hosted games) loads `ammo.js` from the correct origin

## minor: `v4.1.0`

Floating entity labels:
- New `Entity.setLabel`, `getLabel`, `hasLabel` and `removeLabel` attach a text label to any entity. The label is a DOM element that follows the entity on screen, projected every frame, inside the HUD layer
- Labels are saved with the level and restored when it is imported, and they follow the HUD edit-mode rules
- The `Label` entity is deprecated; use entity labels instead

## major: `v4.0.0`

The Redux store is gone and a new game state store takes its place.

**What breaks**
- The `store`, `Provider` and `connect` exports are removed, and so are the `redux`, `redux-thunk` and `inferno-redux` dependencies. Code that imported them from `mage-engine` must move to `state` (below)
- `Level` no longer calls `onStateChange`, and levels are no longer subscribed to a store. Move that logic to `state.subscribe`
- The `loading` option of `GameRunner.start` (which restored a level from saved storage) and the engine's old `localStorage` level storage are removed. Use `state.save` and `state.load` for saves
- The engine no longer tracks network or location changes in a store

**New: game state**
- New `state` export: a store for your game's data with `get`, `set`, `update`, `remove`, `setDefault`, `batch`, `subscribe`, `snapshot` and `hydrate`. Values are addressed by path and validated, and the tree is immutable
- State has a game scope (kept across levels) and a level scope (cleared when a level is disposed); level-owned subscriptions are removed with the level
- Undo and redo through `state.history` (`undo`, `redo`, `canUndo`, `canRedo`, `entries`, `goTo`), with the depth set by `Config.state()` (default 100 entries)
- Saves with `state.save`, `load`, `listSaves` and `deleteSave`, stored in `localStorage` by default; pass your own adapter to `state.setStorage` to store them elsewhere. A level can restore a save and autosave on change through its `state` config (`persist`)

**Teardown fixes**
- Disposing a level now releases its WebGL context and canvas, physics worker memory (bodies, vehicles, shapes and temporaries), dead particle emitters, stale sound timers and post-processing resources
- Keyboard, `Input` and first-person controls register handlers that can be removed, so re-enabling them no longer stacks listeners. `Input` is disabled when a level is disposed and rebuilt when re-enabled
- Fixed errors when disposing a path that never started, a material array, a disabled script's `onDispose`, and a deferred sound that was never set up

## minor: `v3.35.0`

HUD:
- New `UI` export: a DOM layer over the game (`.mage-hud`) with **label**, **button** and **input** widgets, placed by one of nine anchors (`top-left` through `bottom-right`) plus an offset
- `UI.create`, `get`, `has`, `getAll`, `remove`, `clear` and `loadHUD` manage widgets. Each widget handle has `setText`, `getText`, `setValue`, `getValue`, `setStyle`, `setAnchor`, `show`, `hide` and `on`/`off` for `click`, `change` and `submit`
- The HUD is built for each level from `Config.ui(path).hud` before `onCreate` and `onStart`, and cleared when the level is disposed
- `UI.setEditMode` lets an editor select and move widgets
- Keyboard input is ignored while the focus is in a form field (inputs, text areas, selects, editable content), so typing in a HUD input doesn't move the player

## minor: `v3.34.0`

- Version bump; no functional changes.

## minor: `v3.33.0`

Instancing is wired into levels:
- Set `rendering: { instancing: true }` in the level config to draw repeated identical model meshes as one instanced draw each. Picking, physics, scripts and saves are unchanged
- `Stats` now reports the number of instanced groups and meshes

## patch: `v3.32.1`

- The npm package now contains only `dist/mage.js` and `dist/ammo.js` (plus `LICENSE`, `README` and `package.json`). `v3.32.0` accidentally included a local worktree (28,000 files)

## minor: `v3.32.0`

Pause and resume:
- New `GameRunner.pause()`, `resume()`, `togglePause()`, `isPaused()` and `restart()`. Pausing freezes the level update, physics, tweens and, unless you pass `{ audio: false }`, audio
- Levels get `onPause()` and `onResume()` hooks
- Input is paused too: listeners don't fire while paused unless added with `{ whilePaused: true }`. Keys and buttons released during a pause are delivered as releases when the game resumes
- A failed `restart()` removes the loading screen and rejects, so it can be retried
- New opt-in `Instancing` module and `Config.rendering()` for drawing identical meshes as instances (wired into levels in `v3.33.0`)
- Render stats stream to the editor, and the transform gizmo is drawn in its own scene so it no longer interferes with the game scene
- Fixed `getConnectedGamepads` throwing where `navigator` doesn't exist (workers, server-side rendering)

## patch: `v3.31.1`

Level loading fixes:
- Levels whose names contain spaces or capitals (e.g. "Sunny Meadow") now load their preloaded assets — level asset keys keep their exact case instead of being lowercased
- `Router` now URL-decodes the location hash, so navigating to such a level no longer bounces back to `/`; `Router.goTo` encodes each route segment to match
- Each texture URL is now fetched and decoded once: repeat loads of the same file (including particle textures) reuse the first load, with a per-use clone so wrap/repeat/offset settings stay independent
- `Images.load` now waits for textures, so a level's textures are ready before it starts

## minor: `v3.31.0`

Collision decomposition:
- A `MODEL_SHAPE` collider can now use **collision variants** — precomputed sets of convex hulls shipped alongside a model — to approximate concave shapes (doorways, arches, gaps) that a single convex hull would fill in
- Select a variant per placed instance with the new `collisionVariant` physics option; each hull in the set becomes a leaf of the element's compound body, and every leaf still reports contacts under the model's own UUID
- Variant hull sets are loaded automatically from model asset dependencies keyed `collision:<variant>`

## minor: `v3.30.0`

- Version re-tag of `v3.29.0`; no functional changes.

## minor: `v3.29.0`

Model-shape colliders and static collision events:
- New **`MODEL_SHAPE`** collider type (briefly named `HULL` during development) — wraps the element's own geometry in a convex hull, ideal for imported models. It collides with every other collider type and can be static or dynamic
- New **`collisionEvents`** physics option: opt a static (mass-0) body into collision reporting so overlapping static bodies emit `PHYSICS_EVENTS.ELEMENT.COLLISION` — useful for trigger zones (events only, no physical response)
- A subtree whose colliders are all `NONE` is now treated as a valid "no collider" configuration instead of an error

## patch: `v3.28.2`

Collider building overhaul:
- All Box, Sphere, `MODEL_SHAPE` and `NONE` colliders are now built through a single world-space path, so a collider lines up with its visible mesh regardless of scale, rotation, geometry offset, or nesting — and a runtime `enablePhysics()` collider is placed identically to an imported one
- **Rotated box colliders** are now sized by their true extents instead of an inflated axis-aligned bounds
- New **`NONE`** collider type: an element with no shape of its own that still acts as the rigid frame its physics-enabled descendants weld to
- **Sky and Skybox** scenery are now excluded from physics — they no longer generate enormous colliders
- Physics realization is now isolated per element on import, so one bad element can't abort the whole scene

## patch: `v3.28.1`

Reparenting and import fixes:
- Child scale is now persisted when reparenting elements
- Child transforms are reconstructed relative to their parent on import
- Fixed case-mismatched relative imports inside the engine

## minor: `v3.28.0`

Compound physics bodies:
- Rigidly-attached children now contribute compound colliders to their parent's physics body
- Compound bodies are rebuilt when elements are reparented at runtime
- Fixed compound child collider placement

## patch: `v3.27.4`

Kinematic colliders:
- Added kinematic collider support for movable platforms — kinematic bodies push dynamic bodies but are driven by their element's transform

## patch: `v3.27.3`

Per-axis texture wrapping:
- `setTexture` options now support `wrapS` and `wrapT` for independent horizontal/vertical wrapping
- The legacy single `wrap` option still works as a fallback for both axes

## patch: `v3.27.2`

Texture offset:
- `setTexture` options now support `offset: { x, y }` alongside `repeat`
- Added `Element.setTextureOptions(textureType, options)` to update options on an already-set texture

## patch: `v3.27.1`

Reparenting fix:
- World transform is now preserved when reparenting elements out of, or between, parents

## minor: `v3.27.0` / `v3.26.0`

Per-level physics configuration:
- Physics can now be configured per level via the `physics` config resolver
- Configurable `gravity` (`{ x, y, z }`) and simulation step settings, merged over common defaults
- Fixed a TDZ crash in `handleVehicleUpdate` and camera positioning in `SmoothCarFollow`

## patch: `v3.25.8`

Bounding box unification:
- Unified how bounding boxes are calculated across the engine
- Sphere and player collider sizes now use world-space AABBs

## patch: `v3.25.7`

Layers and overridable bounding boxes:
- Gizmos are now rendered on a separate layer
- `Element.boundingBox` can now be overridden
- Now re-exporting `LineSegments2`, `LineSegmentsGeometry` and `LineMaterial`

## patch: `v3.25.6`

Physics dispatcher fix:
- Added missing `sendElementDisposed` to the physics dispatcher

## patch: `v3.25.5`

**Behaviour change** — default physics mass:
- Bodies without an explicit `mass` are now **static** (`mass: 0`) instead of dynamic (`mass: 1`)
- Set `mass` explicitly on elements that should react to forces and gravity

## patch: `v3.25.4`

Physics race condition:
- Fixed the retry loop in `setThirdPersonControls` to clear stale entries before re-adding

## patch: `v3.25.3`

On-demand physics:
- Physics is now enabled on demand when Third Person Controls are requested — no need to enable physics upfront in your configuration

## patch: `v3.25.2`

Error handling:
- Added missing `.catch()` on the `init()` chain in `GameRunner.start()`

## patch: `v3.25.1`

Physics and Third Person Controls improvements:
- Improved the physics system and third person controls behaviour
- Removed debug logging, engine-wide lint cleanup

## minor: `v3.25.0`

Third Person Controls:
- New `ThirdPersonControl`, available via `controls.setThirdPersonControls(target, options)` and the `CONTROLS.TPS` constant
- Physics pipeline fixes to support character controllers
- Added new examples

## patch: `v3.24.10`

Universe fix:
- Fixed universe imports

## patch: `v3.24.9`

Keyboard input:
- `isKeyPressed` is now tracked correctly using `keydown`/`keyup` events

## patch: `v3.24.8`

Mouse input:
- Controls now dispatch the previously missing `drag_end` event

## patch: `v3.24.7`

Camera serialization:
- Camera position is now synced from its holder before serializing in `toJSON`

## patch: `v3.24.6`

Scene integrity:
- Duplicate elements are now prevented when adding elements to the scene

## patch: `v3.24.5`

Importer fixes:
- Fixed importing cameras
- Fixed FBX models that have a root offset

## patch: `v3.24.4`

Animations and skeletons:
- Skinned models and their skeletons are now handled correctly
- Added animation crossfade functions for smooth transitions between animations

## patch: `v3.24.3`

Scenery effects:
- Scenery effects are now usable outside of examples, with working import/export

## patch: `v3.24.2`

Parent/child handling:
- Better parent/child handling using `attach`/`add`, with correct position handling and importing

## patch: `v3.24.1`

Particles fix:
- Fixed deleting emitters

## minor: `v3.24.0`

Particles rewrite:
- All particle emitters now use only the Proton engine
- Particle emitters can now be imported and exported (serialization support)

## patch: `v3.23.44`

Lights fix:
- Lights now update their matrix when updated

## patch: `v3.23.43`

Lights fix:
- Fixed using the wrong function when deserialising sunlights

## patch: `v3.23.42`

Editor support:
- Camera holder now sets its UUID correctly and is selectable

## patch: `v3.23.41`

**Behaviour change** — element storage:
- Elements are now stored and looked up by UUID instead of by name

## patch: `v3.23.40`

Camera improvements:
- Camera now supports `setPosition()` method with position syncing
- Added `getPosition()` returning a plain `{x, y, z}` object
- Added `update(dt)` method to Camera class

Asset path resolution improvements:
- Root-relative paths (starting with `/`) are now preserved as-is across Audio, Images, and Models loaders
- These paths are served from the public folder and no longer have `MAGE_ASSETS_BASE_URL` prepended incorrectly

## patch: `v3.23.39`

Asset path resolution improvements:
- Root-relative paths (starting with `/`) are now preserved as-is across Audio, Images, and Models loaders
- These paths are served from the public folder and no longer have `MAGE_ASSETS_BASE_URL` prepended incorrectly

## patch: `v3.23.38`

Input validation improvements:
- Added better input validation for number types
- Improved validation across input handlers

## patch: `v3.23.37`

Importer fixes:
- Models are now correctly imported into the scene

## patch: `v3.23.36`

Build and importer fixes:
- Fixed babel version target for better browser compatibility
- Fixed importer texture loading issues

## patch: `v3.23.35`

Material import improvements:
- Now setting all material properties correctly on import

## patch: `v3.23.34`

Importer path fix:
- Fixed importer not using the correct asset path

## patch: `v3.23.33`

Texture runtime fix:
- Added missing `needsUpdate=true` after setting textures at runtime

## patch: `v3.23.32`

Asset URL handling:
- Better handling of asset URLs throughout the engine

## patch: `v3.23.30`

Loader updates:
- Updated FBXLoader to latest version

## patch: `v3.23.29`

URL resolution:
- Using correct URLs for asset loading

## patch: `v3.23.28`

Image path fixes:
- Fixed images not using resolved paths (part 2)

## patch: `v3.23.27`

Image path fixes:
- Fixed images not using resolved paths

## patch: `v3.23.26`

Missing asset handling:
- Better handling of missing assets with improved error messages

## patch: `v3.23.25`

Asset importing improvements:
- Better importing of modules using `MAGE_ASSETS_BASE_URL` environment variable for relative path resolution

---

## patch: `v3.20.1`

Better tweening:
- exposing `tweenTo` function from `easing` module.
- Supporting `repeat` option for between.js

### minor: `v3.20.0`

Fixed a series of issues:
- Keyboard input was compromised and no longer working.
- Lights body was not properly set.
- Added easing functions and looping to the constants.
- Fixed camera not setting its body properly.

### minor: `v3.19.0`

Added Labels to the engine. The following has been added:
- `LabelComponent`: When creating a Label, make your Inferno component extend the `LabelComponent` class, as it has the required instructions for the engine.
- `Label` element: uses an Inferno component to render HTML as 3D content in your application.
- `html-to-image`: This library is being used to export Inferno components to images.

### patch: `v3.17.10`

Added missing `.None` to easing function used by Entities.

### patch: `v3.17.9`

Fixed typo.

### patch: `v3.17.8`

Fixed a bug occuring when switching levels with Physics settings enabled.

### patch: `v3.17.7`

Improved disposal of Entities.

### patch: `v3.17.6`

A few improvements:
- `Models.getModel` has been renamed to `Models.get` : a deprecation warning message will be displayed when using `getModel`
- Entities now have a `addTo` method, which allows Entities to be added to other entities. (Similar to `.add`, but with `addTo` the Entity is the child).


### patch: `v3.17.5`

Performance improvements.

### patch: `v3.17.4`

fixed SelectiveOutline

### patch: `v3.17.3`

Retrieving hierarchy, updated lights names

### patch: `v3.17.2`

Supporting Other texture maps.

### minor: `v3.17.0`

Particle Systems are now extending Entity.
### patch: `v3.16.7`

New Math function, new Pass.
### patch: `v3.16.3`

Fixed error in Physics, exporting builtin Scripts.
### minor: `v3.16.0`

Fixed many things, new Scripts, improved Element class.

### patch: `v3.15.2`

Added Palettes.
### patch: `v3.15.1`

Allowing uI to be enabled/disabled in config.
### patch: `v3.14.2`

Allowing transparent scene.
### patch: `v3.14.1`

Physics is dispatching explosions.
### minor: `v3.14.0`

Improved Physics events:

```javascript
export const PHYSICS_EVENTS = {
    DISPATCH: 'physics:dispatch',
    TERMINATE: 'physics:terminate',
    LOAD: {
        AMMO: 'physics:load:ammo',
    },
    READY: 'physics:ready',
    INIT: 'physics:init',
    UPDATE: 'physics:update',
    
    ADD: {
        BOX: 'physics:add:box',
        VEHICLE: 'physics:add:vehicle',
        MODEL: 'physics:add:model',
        PLAYER: 'physics:add:player',
        SPHERE: 'physics:add:sphere',
    },

    ELEMENT: {
        DISPOSE: 'physics:element:dispose',
        COLLISION: 'physics:element:collision',
        UPDATE: 'physics:element:update',

        SET: {
            POSITION: 'physics:element:set:position',
            QUATERNION: 'physics:element:set:quaternion',
            LINEAR_VELOCITY: 'physics:element:set:linear_velocity'
        },

        APPLY: {
            IMPULSE: 'physics:element:apply:impulse'
        }
    },

    VEHICLE: {
        SET: {
            POSITION: 'physics:vehicle:set:position',
            QUATERNION: 'physics:vehicle:set:quaternion'
        },
        RESET: 'physics:vehicle:reset',
        
        SPEED: 'physics:vehicle:speed',
        DIRECTION: 'physics:vehicle:direction'
    }
};
```
### patch: `v3.13.3`

Introduced new physics events:

`RESET_CAR_EVENT`
`SET_CAR_QUATERNION_EVENT`

These two events are currently not used by the `Physics` module.

### patch: `v3.0.4`

Fixed an issue where the keyboard was not supporting numbers.

### patch: `v3.0.3`

Sprites can now rotate using `setRotation(angle)`.

### patch: `v3.0.2`

Fixed a bug in the Mouse module, that wasn't dispatching the right events.

### patch: `v3.0.1`

Fixed a bug where sprites didn't receive mouse input.

### MAJOR: `v3.0.0` 🥳

Renamed Scene to Level, renamed BaseMesh to Element and BaseEntity to Entity.
