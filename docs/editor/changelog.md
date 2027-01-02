---
description: What changed in Mage Studio, the browser-based 3D game editor, grouped by month, newest first.
---

# Changelog

The editor ships continuously — this changelog groups the highlights by month.

## January 2027

- **Get Model Part node** — a new node in the Entity category of visual coding that picks a named part of a model, such as a chest's lid, so Go To, Rotate To, Scale To, Translate, Set Visible and the position, rotation and scale nodes can move just that part. Choose the part from a list or type its name; a missing part shows **Part not found**. See [Visual Scripts](/editor/scripting/visual-scripts#get-model-part)

## December 2026

- **Sharp sun shadows** — a sun light's **Shadows** section has **Follow** (**The camera**, **An entity** or **Nothing**), **Area**, **Quality** (**Low**, **Medium**, **High**) and **Softness**, and **Bias**, **Near** and **Far** moved to a closed **Advanced** section. Camera FOV is gone for suns. Selecting a sun outlines the square it covers, and Preview has a new default **Shadows** option, **As published**. New suns follow the camera; suns in existing levels keep their look. Needs engine `v4.4.0`. See [Lights](/editor/inspector/lights#sun-light-directional) and [Game Preview](/editor/scene/preview)
- **Motion starters** — new starter scripts **Bob** (moves gently back and forth), **Spin** (keeps turning), **Swing** (swings like a pendulum, with an optional pivot) and **TimedMove** (moves out and back on a timer, with a warning first). **PatrolBetweenPoints** gets an **On** switch, **Start delay (s)**, **Roll while moving** and **Radius**; copies added earlier keep working and need to be added again for the new fields. **Set Behaviour Enabled** works with all five. The Add script menu describes them as "Moves this entity gently back and forth around where you placed it.", "Keeps turning this entity around one axis.", "Swings this entity from side to side like a pendulum.", "Moves this entity out and back on a timer, with a warning first." and "Moves this entity back and forth through the points you add." See [Starter Scripts](/editor/scripting/starter-scripts#motions)
- **Follow camera** — a **Follow** tab in the camera inspector makes the camera follow an entity, with offset, look-ahead, follow speeds and a width to keep in view; the camera preview shows the follow view. The Platformer template uses it
- **Shake Camera and Set Camera Target nodes** in visual coding
- **Lives, Hurts and Checkpoint starters** — three new starter scripts: Lives gives an entity lives, a pause after a hit, a safe time and a return to its last checkpoint, Hurts takes lives from whatever touches it, and Checkpoint marks where it returns to. See [Starter Scripts](/editor/scripting/starter-scripts#lives-hurts-and-checkpoint)
- **Visual coding — lives nodes** — Hurt, Restore Lives, On Hurt, On Out Of Lives and On Checkpoint, to hurt or restore an entity and react to its lives. See [Visual Scripts](/editor/scripting/visual-scripts#lives-nodes)
- **Platformer template** — the Platformer level now has a player with lives, a trap, a checkpoint and a lives count on screen that restarts the level when the lives run out
- **Built-in asset library** — every project includes a small set of library models, images and audio marked with a **Library** badge. They are read-only, can't be deleted and don't count toward storage. Drag a library model into the viewport, generate collision for it, and find its licence and credit in the Metadata card
- **Touch buttons** — HUD elements have a **Show on** setting (**Everything**, **Touch devices**, **Not on touch devices**), and elements limited to touch devices are hidden in Preview on a laptop. New **On UI Press**, **On UI Release**, **Is UI Pressed** and **Is Touch Device** nodes work with held buttons, and the platformer controller has **Left button**, **Right button** and **Jump button** fields
- **Burst effect** — a new **Burst** element under FX: short bursts of coloured pieces with Colour, Amount, Force, Fall, Lifetime and Size settings and a **Play** button to preview it while editing. Needs engine `v4.3.0`
- **Particle nodes** — a new **Particles** category in visual coding with **Play Particles** (effect, optional position) and **Stop Particles**. See [Visual Scripts](/editor/scripting/visual-scripts#particle-nodes)
- **Time nodes** — a new **Time** category in visual coding with **Wait**, **Every** and **Cooldown**, to run an action later, on a repeat, or at most once per interval. They follow game time and stop while the game is paused. See [Visual Scripts](/editor/scripting/visual-scripts#time-nodes)
- **Transition nodes** — Go To, Rotate To, Scale To and Fade To get a **finished** output that runs an action when the movement ends, and a **Curve** choice: Constant, Ease in, Ease out or Ease in and out. A new movement of the same kind on an entity now stops the previous one
- **Platformer controller** — the **PlatformerController** starter now forgives late and early jumps, makes lower jumps when you let go early, allows optional air jumps, turns the character to face its movement and plays idle, run and jump animations. It has new fields, an **On** switch and an **Older version** label on copies added earlier, which keep working as before. See [Starter Scripts](/editor/scripting/starter-scripts)
- **Visual coding — behaviour nodes** — Set Behaviour Enabled switches a starter on or off from another script, and On Jump and On Land run actions when the platformer jumps or lands. They need a copy of PlatformerController added after this release
- Engine updated to `v4.3.0`, which reports the real grounded state and velocity for player bodies
- **Publish** — the **Share** button and its dialog are called **Publish** again. The **Play online** and **Download** tabs are unchanged. See [Deploying](/editor/build-and-deploy/deploying) and [Downloading your game](/editor/build-and-deploy/downloading)
- **Level templates** — pick a starting level when you create a project or a level: an empty level, a platformer or a top-down game. A notice explains what was added when the level opens
- **Starter scripts** — an entity's Scripts inspector has a **Starter scripts** menu with ready-made behaviours: platformer and top-down controllers, Follow Target, Patrol Between Points, Take Damage and Flash, and Simple Collectible
- **Sound nodes** — **Play Sound**, **Stop Sound**, **Pause Sound** and **Set Volume** in the Audio category of visual coding, for entity and level scripts. Play Sound has Volume, Loop, Pitch and "If already playing" (Start again or Play on top, up to 8 copies at once), and the nodes warn when the entity isn't a sound or has no file. See [Visual Scripts](/editor/scripting/visual-scripts#sound-nodes)
- **Sound inspector** — pick a sound's file from your project's audio, set Volume (0 to 1), Loop and Autoplay, and press Play to hear it. Placed sounds stay silent while you edit. See [Inspector](/editor/inspector/properties#audio)
- **Script fields** — each attached script can expose fields that you edit per entity in the inspector, under the script
- **Script order** — an entity's scripts keep the order you set, and reordering can be undone and redone with `Ctrl/Cmd+Z` and `Ctrl/Cmd+Shift+Z`
- **Level script panel** — the level's script picker is redesigned with a card, toolbar and add menu; removing a script asks for confirmation, and a failed change restores the previous script
- **Send Event and On Event nodes** in visual coding for messaging between scripts
- **Starter library blocks** — Clamp Rotation, Lerp Between and Distance Check are added to the block library, library block descriptions show in the palette, and library blocks appear in palette search
- **Entity tags** — add and remove tags in the inspector
- A 404 page for unknown project and level addresses
- **Triggers** — a **Trigger** switch in the Physics tab turns a Box, Sphere or Model Shape collider into an area that things pass through. It hides Mass, Kinematic and Collision Events, and is drawn as a dashed blue outline when colliders are shown. See [Triggers](/editor/inspector/physics#triggers)
- **On Enter and On Leave nodes** — a visual coding node pair for triggers, with an optional **Only tag** and an **other** output that holds the entity that entered or left. A node pointed at an entity without a trigger shows a warning
- **Simple Collectible** uses the entity's trigger when it has one, so the player runs through it without being slowed, and works as before otherwise
- **Disable Physics** now removes only the entity's physics body; the entity itself stays in the scene

## November 2026

- **HUD editing** — add **Label**, **Button** and **Text Input** widgets from the Add menu or the Assets **UI** tab, drag them into the viewport, and move them there. A **HUD** node in the hierarchy lists them, the inspector edits their text, anchor, style and custom CSS, and **Toggle HUD** in the View group shows or hides the layer
- **Visual coding — UI nodes** — Get UI Element, On UI Click / Change / Submit, Set UI Text / Value / Visible / Style, Get UI Text and Number To Text
- **Visual coding — State nodes** — Get State, Set State, Add to State, On State Change, Undo State and Redo State, for the engine's new game state
- **Entity labels** — a **Label** tab in the inspector turns a floating label on for a mesh or model and sets its text and offset; the Get Entity Label node lets scripts change it
- **Works while paused** — input listener nodes have a **Works while paused** checkbox and, by default, stop firing while the game is paused
- **Share** — the Publish button is now **Share**. The dialog has two tabs, **Play online** and **Download**; Download prepares a zip of your game that you can host yourself
- **Collision panel** — restyled with a clearer layout for configuration and new variants
- **Instanced rendering** — a switch in the level's simulation properties, and the FPS counter now shows draws, triangles and instanced meshes
- **Model previews** render off the main thread, so the editor stays responsive while they draw
- Fixes: deleting a library block instance removes its internals too (a leftover node could stop an entity from loading its physics); clicking the Level root keeps the scene selected; the FPS pills and notifications are laid out together at the bottom left; the preview releases its graphics context when it stops; switching away from the editor no longer leaves the engine running; collapsible inspector sections work with the keyboard
- Only a project's owner can read or change its levels, scenes, entities, builds and deployments
- Engine updated to `v3.34.0`, `v3.35.0`, then `v4.0.0` (state and HUD), `v4.1.0` (labels), `v4.1.1` and `v4.1.2`

## October 2026

- **Game nodes** — Pause Game, Resume Game, Toggle Pause, Restart Level, Is Game Paused, On Game Paused and On Game Resumed; scripts get `onPause()` and `onResume()`
- **Delete assets** — right-click an asset tile and choose **Delete**; deletion is blocked, with a list of what's using it, while the asset is still referenced by the scene or another asset
- **Frozen library blocks** — a block dropped from the library is now a read-only instance linked to its library definition; expand it to view its internals, or choose **Detach from library (make editable)** to turn it back into an ordinary group
- Game preview: switching to a non-start level now loads that level's assets instead of an empty scene
- Copy/paste of the selected element works while a text field has focus, as long as no text is selected
- Asset tiles wrap correctly at any panel width
- Engine updated to `v3.31.1`: levels with spaces or capitals in their names load correctly, and each texture is fetched only once. Updated to `v3.32.1` later in the month, with pause and resume support

## September 2026

- **Reorganize toolbar** — with several elements selected, lay them out as a **Grid**, **Line**, **Circle**, or **Arc** with adjustable spacing
- **Boolean node** — a true/false variable node in visual coding
- Fixes: a group's exposed ports accept connections; the Hierarchy panel refreshes when an element is renamed; by-key nodes accept a dynamic string key; arrow keys move the cursor in focused text fields instead of the camera

## August 2026

- **Collision decomposition** — new Collision tab in the asset inspector generates named collision variants from a model (Fast / Balanced / Precise presets), selectable per instance in the physics inspector
- **Model preview** — model assets now render a live clay preview in the asset inspector
- **Visual coding — node groups** — group a selection (`Ctrl/Cmd+G`), collapse/expand it, expose internal handles as named ports, and ungroup (`Ctrl/Cmd+Shift+G`)
- **Visual coding — block library** — save a group as a reusable block, scoped to the project or your whole account, and drag it from the palette's Library section into any script
- **By-key transform nodes** — Get/Set Position, Rotation, Scale, and Quaternion by a string key
- **Multi-select** — `Ctrl/Cmd`/`Shift`-select multiple scene elements, transform them as a group, and batch-reparent them
- Physics inspector adds **Model Shape** and **None** collider types; engine updated to `v3.31.0`

## July 2026

- **Kinematic colliders** — new Kinematic toggle in the physics inspector for movable platforms that carry other bodies
- **World transform editing** — inspector position/rotation fields show and edit world-space values when the World space toggle is active; scale stays local
- **Variable Reference node** — reuse any variable in a visual script without dragging long edges
- Wider zoom-out range for large visual coding graphs
- Fixes: copy/paste preserves geometry and no longer double-pastes; reparenting persists the child's transform correctly
- Engine updated to `v3.28.x`: compound colliders for attached children, reparenting fixes

## June 2026

- **Texture options** — per-texture Repeat, Offset, and Wrapping controls (Repeat / Clamp to edge / Mirrored repeat), with per-axis wrapping via the link/unlink toggle
- **Per-level physics** — Simulation tab settings now reach built and deployed games
- **Cascade delete** — deleting a parent removes its children, with a clear warning dialog

## May 2026

- **Editor UI redesign** — new global header with project/level breadcrumb, floating viewport toolbar, refreshed asset tiles and dropdowns
- **Per-level physics** — new Simulation tab on the level inspector: gravity direction/magnitude with game-feel presets, simulation tick rate, and max substeps

## April 2026

- **Game preview** — play your game inside the editor with real physics, scripts, and controls; includes pause/resume, element inspection, a console overlay, and quality/resolution settings
- **Physics, controls & collision nodes** — Enable/Disable Physics, On Collision, Get Physics State, First/Third Person Control, and more in visual coding
- **Alignment guides** — nodes snap to blue helper lines while dragging in the visual editor
- **Rename entities** — from the inspector or by double-clicking in the hierarchy
- **Auto-save for scripts** — text and visual scripts save automatically a couple of seconds after you stop editing

## March 2026

- **Animations in the editor** — animations inspector tab with per-clip playback, loop toggle, crossfade, speed and weight controls
- **Getting Started tutorial** — a guided tour for first-time users, reopenable from the Help menu
- **In-app issue reporting** — Report issue entry in the Help menu
- **Usage view** — see your plan's storage, deployment, and upload limits from the user dropdown
- **More visual coding nodes** — expanded node catalog with improved inputs
- Sign-in/sign-up fixes and API authentication hardening

## February 2026

- **Lights inspector** — complete controls for all light types, including shadows
- **Particle & effects inspectors** — full editing for Fire, Explosion, Trail, Rain, Snow, Fountain, plus scenery effects
- **Undo/redo** — `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z` for transform edits
- **Hierarchy search** — filter the scene tree by name
- **Drag-and-drop reparenting** — restructure the hierarchy directly
- **Improved visual coding palette** — categorized, searchable node list with better styling
- Large entity configurations no longer fail to save (413 errors fixed)
