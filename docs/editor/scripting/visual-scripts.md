---
description: "Build game logic in the editor by connecting nodes, with no code needed. Visual scripts compile to JavaScript when you build your project."
---

# Visual Scripts

Visual scripts let you build game logic using a node-based editor — no code required. You connect nodes together to define behaviors, reactions to events, and game flow. Behind the scenes, visual scripts are compiled to JavaScript.

## The Visual Editor

The visual editor is built on React Flow and provides a canvas where you create and connect nodes:

- **Drag nodes** from the node palette onto the canvas
- **Connect nodes** by dragging from an output port to an input port
- **Pan and zoom** the canvas to navigate large graphs (the zoom range accommodates very large graphs)
- **Minimap** in the corner provides an overview of the entire graph
- **Color-coded edges** help trace data flow between nodes
- **Alignment guides** — while dragging a node, blue helper lines appear when its edges align with another node, and the node snaps into alignment
- **Auto-save** — changes are saved automatically a couple of seconds after you stop editing, with a brief "Saved" indicator

## Creating a Visual Script

1. Open the **Scripts** tab in the assets panel
2. Click the **create** button and choose to create a visual script
3. Provide a name for the script
4. The visual editor opens with an empty canvas

## Script Scope

Visual scripts have two scope options:

| Scope | Description |
|-------|-------------|
| **Entity** | Attached to a specific entity. The `start(entity)` method runs when the entity loads. Use for entity-specific behaviors like movement, reactions, and animations |
| **Level** | Attached to the level itself. The `onCreate()` method runs when the level loads. Use for global game logic, initialization, and level-wide event handling |

## Node Palette

The node palette is a searchable, categorized list of all available nodes. Drag any node from the palette onto the canvas to add it to your graph. The palette is filtered by script scope — level scripts see level lifecycle events (On Create / On Start / On Update), entity scripts see entity lifecycle events (On Start / On Update).

### Event Nodes

Event nodes trigger the connected logic when a specific event occurs:

| Node | Description |
|------|-------------|
| **Keyboard Listener** | Fires on key press/release |
| **Is Key Pressed** | Query whether a key is currently held |
| **Mouse Click / Down / Up / Move** | Fires on mouse interaction |
| **Get Mouse Position** | Read the current mouse position |
| **Element Click** | Fires when a specific entity is clicked |
| **Gamepad Button / Axis / Connected** | Fires on gamepad input |
| **Touch Start / End / Move** | Fires on touch screen input |

### Entity Nodes

| Node | Description |
|------|-------------|
| **Entity** | Reference to a specific entity (use entity picker to select) |
| **Self** | Reference to the entity this script is attached to |
| **Get Position / Rotation / Scale** | Read the entity's current transform |
| **Get Name** | Get the entity's name |
| **Find Entity By Name** | Look an entity up at runtime |
| **Clone Entity** | Create a copy of an entity |
| **Destroy Entity** | Remove an entity from the scene |
| **Set Data / Get Data** | Store and read arbitrary values on an entity |

#### Get Model Part

**Get Model Part** reaches one named part of a model, such as a chest's lid, the spikes of a trap or a car's wheels, so a script can move, turn, scale, show or hide just that part. Connect a model entity (an **Entity** or **Self** node) to its **entity** input, then wire its **part** output to a node that accepts a part.

**Choosing a part.** Click the **Part** field to open a searchable list of the connected model's parts, indented the way they are nested in the model file. If several parts share a name, the list tells them apart by their parent. When the editor doesn't know the model yet, for example because the entity comes from another node, type the part's name instead. A typed name uses the first part with that name.

Names can differ from the modelling program: in GLTF and FBX files, spaces in a part's name become underscores, so "Chest Lid" is listed as `Chest_Lid`. Pick from the list when you can.

**Nodes that accept a part.** Get Position, Get Rotation, Get Scale, Set Position, Set Rotation, Set Scale, Translate, Set Visible, Go To, Rotate To and Scale To, plus the Get and Set **By Key** nodes for position, rotation, scale and quaternion (see [Transform Nodes](#transform-nodes)). Nodes not on this list refuse the connection while you draw it, and so do the physics nodes: a part has no physics body of its own.

What to expect:

- Positions and rotations are relative to the part's parent inside the model, not to the level.
- Only that entity changes. Other copies of the same model keep their parts where they were.
- A playing animation wins over changes to its bones, so a part of an animated character may snap back while the animation plays.
- Colliders keep the shape of the whole model. Moving a part doesn't move or reshape the collider.

**Part not found.** If the model has no part with that name, the node shows a **Part not found** warning. The script's card in the entity's **Scripts** inspector shows `Part not found: <name>`, and the browser console logs a warning naming the part and the entity. The rest of the script keeps running; the nodes wired to that part do nothing.

**Example: opening a chest's lid.** Add an **Entity** node for the chest and wire it to **Get Model Part**. Choose `lid` in its **Part** field. Wire the **part** output to the **entity** input of **Rotate To**, set the rotation you want, and run Rotate To from an event such as **Mouse Click**. Only the lid turns; a second chest in the level stays shut.

### Transform Nodes

| Node | Description |
|------|-------------|
| **Set Position / Rotation / Scale** | Set absolute transform values |
| **Translate** | Move relative to current position |
| **Look At** | Orient entity to face a target |
| **Get / Set Position By Key** | Read or write one component (`x`, `y`, `z`) of position, chosen by a string key |
| **Get / Set Rotation By Key** | Read or write one component of rotation by key |
| **Get / Set Scale By Key** | Read or write one component of scale by key |
| **Get / Set Quaternion By Key** | Read or write one component of the quaternion by key |

::: tip By-key nodes
The **By Key** nodes take the axis as a `key` input (a string like `"y"`) instead of a fixed node per axis — handy when the axis is computed or comes from a variable. Passing an invalid key raises a clear runtime error.
:::

### Transition Nodes

| Node | Description |
|------|-------------|
| **Go To / Rotate To / Scale To** | Smoothly animate to a target value |
| **Fade To** | Smoothly animate opacity |

Each transition node has a **Curve** choice and a **finished** output:

| Curve | Movement |
|-------|----------|
| **Constant** | Steady speed from start to end. This is the default, and it looks the same as it did before Curve existed |
| **Ease in** | Starts slowly and speeds up |
| **Ease out** | Starts fast and slows down at the end |
| **Ease in and out** | Slow at both ends, fastest in the middle |

The **finished** output runs the Action it is connected to once the movement has reached its target. For example, to shrink an entity and then remove it, connect **Scale To**'s `finished` output to an Action that contains **Destroy Entity**. The entity is destroyed only after it has finished shrinking.

A new movement of the same kind on the same entity stops the one before it: starting a second **Go To** while the first is still moving replaces it instead of fighting it. Go To, Rotate To, Scale To and Fade To count as four different kinds, so a Go To and a Scale To can run together. The `finished` output of a movement that was stopped this way does not run, and neither does the output of a movement whose entity was destroyed.

::: tip
Curve and `finished` need engine `v4.3.0` or newer, the version Mage Studio uses. Graphs saved before these options existed keep working as they did.
:::

### Time Nodes

The **Time** category of the palette holds three nodes for scripts that need to wait, repeat or limit how often something happens. They work in entity scripts and in level scripts. Every **Seconds** field takes a typed number, or a number node wired into it.

| Node | Inputs | What it does |
|------|--------|--------------|
| **Wait** | Seconds | Runs the connected Action once, that many seconds after it is triggered. Triggering it again while it is waiting starts the wait over |
| **Every** | Seconds, Start after, On | Runs the connected Action over and over, once every `Seconds`. It starts counting when the script starts |
| **Cooldown** | Seconds | Lets the first trigger through and ignores every other trigger until `Seconds` have passed |

**Every** has two extra inputs. **Start after** is the time before the first run: leave it empty and the first run comes after one full interval. For example, Every 2 with Start after 1 runs at about 1, 3 and 5 seconds. The optional **On** input takes a true or false value: false stops the timer, and true starts it again from the beginning.

#### Triggering Wait and Cooldown

**Wait** and **Cooldown** need something to trigger them. There are two ways:

- **A wired trigger.** Connect an event node, a Branch or another node's Action output to the node's `trigger` input. Only that wire triggers it.
- **Running with an Action.** Put the node inside an Action node and leave its `trigger` input unconnected. It is triggered each time that Action runs.

A Wait or Cooldown that sits outside any Action and has no wire on `trigger` is never triggered.

For example, Wait 0.65 after an On Collision event runs its Action about 0.65 seconds after each collision. Cooldown 1 after a key press runs its Action once even if the key is pressed five times in half a second, and runs it again for the first press after that second is over.

#### Pausing, destroying and restarting

- Time nodes follow game time. While the game is paused they stop counting, and when it resumes they go on from where they were. A Wait of 1 second that is paused for 3 seconds still runs 1 second of play time after its trigger.
- When the entity that owns the script is destroyed, or the level is restarted or left, its time nodes are dropped. A pending Wait or Every never runs late, and nothing is reported as an error.

#### Zero or negative seconds

- **Wait** runs its Action on the next frame.
- **Every** runs its Action once per frame.
- **Cooldown** never blocks: every trigger goes through.

### Material Nodes

| Node | Description |
|------|-------------|
| **Set Color** | Change material color |
| **Set Opacity** | Change transparency |
| **Set Visible** | Show or hide entity |
| **Set Wireframe** | Toggle wireframe rendering |
| **Set Metalness / Roughness** | Adjust PBR material properties |
| **Set Emissive / Emissive Intensity** | Control self-illumination |

### Animation Nodes

| Node | Description |
|------|-------------|
| **Play Animation** | Start an animation by name |
| **Stop Animation** | Stop a specific animation |
| **Stop All Animations** | Stop all running animations |
| **Crossfade To** | Smoothly blend to another animation |
| **Set Animation Speed** | Change an animation's playback speed |
| **Set Animation Weight** | Set an animation's blend weight |

### Physics Nodes

| Node | Description |
|------|-------------|
| **Enable / Disable Physics** | Turn the physics body on or off at runtime |
| **Set / Get Linear Velocity** | Control linear movement speed |
| **Set / Get Angular Velocity** | Control rotational speed |
| **Get Physics State** | Read the body's simulation state. The `grounded` output is a yes/no value, so it connects to **Branch** |
| **On Collision** | Fires when the entity collides |
| **On Enter** | Runs once when something enters the entity's trigger |
| **On Leave** | Runs once when something leaves the entity's trigger |
| **Set Physics Position / Rotation** | Teleport the physics body |

#### On Enter and On Leave

Both nodes take an **entity** input, which must have **Trigger** turned on in its [Physics tab](/editor/inspector/physics#triggers). If it doesn't, the node shows a warning, "This entity has no trigger".

- **Only tag** (optional) limits the node to visitors that have that tag. Leave it empty to react to anything. On Leave also reacts to a visitor that had the tag when it entered, even if it was destroyed or lost the tag inside.
- The **action** output runs once per visitor.
- The **other** output holds the entity that entered or left. It is empty when that entity was destroyed.

Use **other** to act on the visitor, for example to hurt the player who walked into a trap. A thing destroyed or disabled inside a trigger counts as leaving, and a trigger that is disabled makes everything inside leave. **Disable Physics** removes only the entity's physics body; the entity stays in the scene.

### Starter Behaviour Nodes

These nodes work with the [PlatformerController starter](/editor/scripting/starter-scripts). **Set Behaviour Enabled** also works with the five [motion starters](/editor/scripting/starter-scripts#motions): Bob, Spin, Swing, TimedMove and PatrolBetweenPoints. They need a copy of the starter added after they were introduced: a copy marked **Older version** ignores them, and the editor logs one console warning naming the entity.

| Node | Description |
|------|-------------|
| **Set Behaviour Enabled** | Switches a starter on or off for an entity. Pick the starter in the dropdown and connect the entity; **on** is a checkbox or a connected yes/no value. While it is off the player ignores keys and buttons and stops moving sideways, but gravity still applies |
| **On Jump** | Runs its actions once each time the entity's PlatformerController jumps |
| **On Land** | Runs its actions once each time the entity's PlatformerController lands |

### Lives Nodes

These nodes work with the [Lives, Hurts and Checkpoint starters](/editor/scripting/starter-scripts#lives-hurts-and-checkpoint). Each takes an **entity** input that must have the Lives starter. In an entity script, leaving it empty uses the script's own entity. A level script has no entity of its own, so connect one. An entity without Lives logs one warning in the console.

| Node | Inputs | Outputs | Description |
|------|--------|---------|-------------|
| **Hurt** | **entity**, **amount** (number, default `1`; also a field on the node, **Lives taken**) | none | Takes lives from the entity. It does nothing during the entity's pause or safe time |
| **Restore Lives** | **entity** | none | Fills the lives, forgets the checkpoints and takes the entity back to its start |
| **On Hurt** | **entity** | **action**, **livesLeft** (number), **other** (entity) | Runs each time the entity loses lives. **other** is what hurt it, and is empty when there is no other entity |
| **On Out Of Lives** | **entity** | **action** | Runs when the entity loses its last life |
| **On Checkpoint** | **entity** | **action**, **checkpoint** (entity) | Runs when the place the entity returns to changes. **checkpoint** is the checkpoint entity |

### Controls Nodes

| Node | Description |
|------|-------------|
| **First Person Control** | Enable first person controls |
| **Third Person Control** | Enable the third person character controller |
| **Disable Controls** | Turn active controls off |

### Audio Nodes

| Node | Description |
|------|-------------|
| **Play Sound** | Play a sound placed in the level |
| **Stop Sound** | Stop a sound and go back to its start |
| **Pause Sound** | Pause a sound; the next Play Sound goes on from the same point |
| **Set Volume** | Set a sound's volume, from 0 to 1 |

### Sound Nodes

The four sound nodes work in entity and level scripts. Each one has an **entity** input: connect the sound entity you placed in the level (see [Adding Elements](/editor/scene/adding-elements#sound) and the [inspector](/editor/inspector/properties#audio)).

#### Play Sound

| Field | Default | Description |
|-------|---------|-------------|
| **Volume (0-1)** | empty ("Sound's own") | Volume for this play only. Empty uses the volume set in the inspector. Accepts a wired number |
| **Loop** | Sound's own | **Sound's own**, **On** or **Off** |
| **Pitch (1 = normal)** | 1 | Playback speed and pitch. Accepts a wired number |
| **If already playing** | Start again | **Start again** restarts the sound. **Play on top** adds another copy while the first keeps playing |

With **Play on top**, many plays in a row (coins, for example) are all heard, up to 8 copies of the same sound at once. A ninth replaces the oldest.

#### Stop Sound, Pause Sound and Set Volume

- **Stop Sound** stops every copy of the sound and goes back to the start.
- **Pause Sound** pauses it. A later **Play Sound** goes on from the same point.
- **Set Volume** takes a value from 0 to 1 (default 1, or a wired number). It lasts until the level restarts, and it applies to every later play that leaves Volume empty.

#### Warnings on the node

A sound node shows an amber warning when the connected entity isn't a sound ("This entity isn't a sound") or when the sound has no file chosen yet. Connections are never refused, and the warning doesn't stop the game.

#### Browsers block sound until the first tap

Browsers keep sound blocked until the player taps or presses a key. A one-shot sound asked for before that is skipped, not saved up, and no error is logged. A looping sound starts at the first tap or key press instead.

Sounds follow the level: they stop when the level is left or restarted, and they pause with the game.

### Particle Nodes

The **Particles** category plays and stops a particle effect, such as Burst, Fire or Rain. Both nodes are available in level and entity scripts.

| Node | Inputs | Description |
|------|--------|-------------|
| **Play Particles** | **effect**, **position** (optional) | Plays the effect. With a position connected, it plays there; without one, it plays where the effect is placed |
| **Stop Particles** | **effect** | Stops the effect. Pieces already in the air finish |

Connect an effect entity (an **Entity**, **Find Entity By Name** or similar node) to **effect**. A **position** is a world position, such as the **position** output of **Get Position**. If you wire an entity that is not a particle effect, the node shows a warning: "*name* isn't a particle effect. Connect one, such as Burst or Fire."

With a position, a Burst plays there without moving the placed effect. Effects that run on, such as Fire and Rain, start there and run until **Stop Particles**; playing one again moves it.

::: tip Waiting for Play Particles
An effect that should wait for **Play Particles** needs both **Auto Emit** and **Emit in Editor** off. Burst has only **Auto Emit**, which is off by default.
:::

#### Example: a burst when a coin is collected

On the coin's script, add a Burst to the level and name it, for example `CoinBurst`:

1. **On Collision** (or your own pickup event) starts the flow.
2. **Self** goes into **Get Position**.
3. **Find Entity By Name** with `CoinBurst` goes into the **effect** input of **Play Particles**, and **Get Position**'s **position** output goes into its **position** input.
4. Then **Destroy Entity** on **Self** removes the coin.

The burst plays where the coin was, and keeps playing after the coin is gone.

### Light Nodes

| Node | Description |
|------|-------------|
| **Set Light Color** | Change light color |
| **Set Light Intensity** | Change light brightness |
| **Set Light Shadow** | Toggle shadow casting |

### Camera Nodes

| Node | Description |
|------|-------------|
| **Set Camera Position** | Move the camera |
| **Set Camera Look At** | Point the camera at a target |
| **Shake Camera** | Shake the view for a moment. Takes a **Strength** and a number of **Seconds** (both default to 0.5), typed or connected |
| **Set Camera Target** | Make the camera follow the connected entity. With no entity connected, the camera stops following |
| **Set Orbit Enabled** | Enable/disable orbit controls |

Set Camera Position and Set Camera Look At have no effect while the camera is following an entity, whether it was set up in the [Follow tab](/editor/inspector/camera#follow) or by Set Camera Target. Stop following first.

Shake Camera is skipped for players who prefer reduced motion. If Set Camera Target is given an entity that can't be found at run time, the camera stays where it is.

### UI Nodes

UI nodes work with the widgets of the HUD: labels, buttons and text inputs. Start with **Get UI Element**, which finds a widget by its name, and wire its `element` output into the other nodes.

| Node | Description |
|------|-------------|
| **Get UI Element** | Finds a HUD widget by name |
| **On UI Click / Change / Submit** | Fires when a button is clicked, or when a text input changes or is submitted with Enter |
| **On UI Press** | Fires when a button goes down, before the finger or mouse button comes back up |
| **On UI Release** | Fires when a button that was pressed is let go |
| **Is UI Pressed** | A true/false value: is the button held right now? Read it from an update or an action |
| **Is Touch Device** | A true/false value: is the player's main pointer a finger? |
| **Set UI Text / Value / Visible / Style** | Changes a widget's text, value, visibility or style |
| **Get UI Text** | Reads a widget's text |

**On UI Press, On UI Release and Is UI Pressed** are for controls that act while a button is held, such as hold to run.

- **When release runs.** On UI Release runs once per press, when the last finger or mouse button comes off. It also runs when the finger slides off the button, when the touch is cancelled, when the button is hidden, and when the window loses focus, so nothing stays stuck. Pressing Enter or Space on a focused button counts as a press, and letting go as a release.
- **Two buttons at once.** Each button tracks its own touches, so two buttons can be held together with two fingers. Two fingers on the same button count as one press, and release runs when the second one lifts.
- **A new press needs a new touch.** If a finger slides off a button and back on, the button is not pressed again. Lift the finger and touch the button again.
- **Text inputs aren't supported.** On UI Press, On UI Release and Is UI Pressed do nothing on a text input. Use On UI Change or On UI Submit instead.
- **Click still works.** On UI Click behaves as before, including on a button that also uses press and release.
- **Paused games.** Like On UI Click, press and release keep running while the game is paused, so pause menus can use them.
- **Holding is safe on phones.** A button that uses press or release doesn't select text, open a context menu, or scroll or zoom the page while it is held.

**Is Touch Device** is true when the main pointer is a finger. A laptop with a touchscreen, where the main pointer is still the mouse, is not a touch device.

#### Touch buttons

This walkthrough adds on-screen controls for a platformer that appear only on phones and tablets.

1. Add three **Button** widgets from the **Add** menu and name them, for example, `left`, `right` and `jump`. Drag them into place in the viewport.
2. Select each button and, in the inspector, set **Show on** to **Touch devices**. The options are **Everything** (the default), **Touch devices** and **Not on touch devices**.
3. Select the entity that uses the **PlatformerController** starter script (add it from the **Starter scripts** menu in the entity's Scripts inspector) and, in the controller's fields, pick your buttons in **Left button**, **Right button** and **Jump button**.

The player now runs left and right while a finger holds the matching button, and jumps when the jump button goes down. Letting go of the jump button early gives a short hop. While the game is paused the controller ignores the buttons and forgets what was held, and a controller that is switched off ignores them too.

The buttons stay visible in the editor, each with a small label such as **Touch only**, so you can place them. In the [preview](/editor/scene/preview#touch-only-elements) on a laptop they are hidden.

### Variable Nodes

| Node | Description |
|------|-------------|
| **Number** | A numeric constant |
| **String** | A text constant |
| **Vector2** | A 2D vector (X, Y) |
| **Vector3** | A 3D vector (X, Y, Z) |
| **Quaternion** | A quaternion rotation (X, Y, Z, W) |
| **Variable Reference** | Reuse another variable anywhere in the graph without a long edge — pick any named variable node and its outputs are mirrored |

### Logic Nodes

| Node | Description |
|------|-------------|
| **Branch (If/Else)** | Route execution based on a condition |
| **Lower Than / Greater Than** | Numeric comparison |
| **Equal / Not Equal** | Equality comparison |
| **And / Or / Not** | Boolean operators |
| **Has Tag** | Check if an entity has a specific tag |

### Math Nodes

| Node | Description |
|------|-------------|
| **Add / Subtract / Multiply / Divide / Modulo** | Arithmetic |
| **Negate** | Invert a value's sign |
| **Clamp** | Constrain a value to a range |
| **Lerp** | Linear interpolation between two values |
| **Random Float / Random Int** | Random number generation |
| **Get Distance** | Distance between two positions |
| **Deg to Rad** | Convert degrees to radians |

### Tag Nodes

| Node | Description |
|------|-------------|
| **Add Tag** | Add a tag to an entity |
| **Remove Tag** | Remove a tag from an entity |

### Debug Nodes

| Node | Description |
|------|-------------|
| **Console Log** | Print a value to the console (visible in the [preview console](/editor/scene/preview#console)) |

## Action Nodes

Action nodes are special container nodes. You can drag other nodes inside them to group related logic. This helps organize complex graphs into clear, logical blocks.

## Node Groups

Groups bundle several nodes into a single labelled container you can collapse, reuse, and reason about as a unit.

### Creating a group

Select two or more nodes, then press `Ctrl/Cmd+G` — or right-click and choose **Group N nodes**. The nodes are wrapped in a labelled container.

### Collapsing and expanding

**Double-click** a group to collapse it to a compact node (or expand it again) — collapsed groups expose one handle per boundary port and hide their internals. You can also use **Collapse** / **Expand** from the right-click menu.

### Group ports

Right-click a node inside a group to **Expose input** or **Expose output** for one of its handles — this promotes that handle to a named port on the group's edge, so you can wire the group from outside without expanding it. Exposed ports persist even when nothing is connected; choose **Unexpose** to remove one.

### Ungrouping

Press `Ctrl/Cmd+Shift+G`, or right-click and choose **Ungroup**, to dissolve a group back into its individual nodes.

### Right-click menu

The canvas context menu adapts to what's under the cursor and offers, as applicable: **Group N nodes**, **Collapse** / **Expand**, **Ungroup**, **Add to library**, and per-handle **Expose / Unexpose** options.

## Block Library

A **block** is a saved, reusable snapshot of a group — its nodes, internal wiring, and ports — that you can drop into any script. Unlike a group (which lives in one script), a block persists in a library and can be reused freely.

### Saving a block

Right-click a group and choose **Add to library** to open the **Save block to library** dialog:

- **Block name** — a descriptive name (the group is renamed to match)
- **Available in all projects** — when on (the default), the block is saved to your account and appears in every project; when off, it's saved to the current project only

### Using blocks

The node palette has a **Library** section at the bottom, split into:

- **This project** — blocks scoped to the current project
- **My library** — your account-wide blocks

Each entry shows the block's name and port count. Drag a block onto the canvas to add an instance, or use its delete button to remove it from the library.

### Block instances

A dropped block is a **read-only instance** linked to the library block it came from. You can expand it to see its nodes and wiring, but you can't select, move, delete, or rewire anything inside it, edit its ports, ungroup it, or add it to the library again. Moving and connecting the instance as a whole works like any other group.

To change an instance, right-click it and choose **Detach from library (make editable)**. It becomes an ordinary group that you can edit freely, and it's no longer linked to the library block.

## Variable Reference Node

The **Variable Reference** node lets you reuse a variable's value anywhere in the graph without dragging a long wire across the canvas — pick a named variable and its outputs are mirrored at the reference. See the [Variable Nodes](#variable-nodes) list.

## Entity Picker

When working with **Entity** nodes, you can click "Pick from Scene" to enter entity picker mode. The 3D viewport then lets you click on any entity to select it as the reference for that node — no need to type entity names manually.

## Compiling

Visual scripts are compiled to JavaScript before they can be used in a build. The compilation:

1. Performs a topological sort of the graph
2. Generates JavaScript code for each node
3. Assembles everything into a class that extends `BaseScript` (entity scope) or `Level` (level scope)

You can preview the compiled code at any time by opening the **compiled code preview** modal. Any compilation errors are displayed here as well.

## Code Preview

The editor includes a **read-only code view** that shows the compiled JavaScript output of your visual script. This is useful for understanding what the graph produces and for debugging.

::: tip
You can switch between the visual editor and the compiled code view using the mode toggle at the top of the editor.
:::
