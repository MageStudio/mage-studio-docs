---
description: "Ready-made behaviours you add to an entity from the Scripts inspector, with every field of the PlatformerController, Lives, Hurts, Checkpoint and motion starters (Bob, Spin, Swing, TimedMove and PatrolBetweenPoints)."
---

# Starter Scripts

Starter scripts are ready-made behaviours for common game needs, such as platformer and top-down controllers, Follow Target, Patrol Between Points, Take Damage and Flash, Simple Collectible, Lives with its Hurts and Checkpoint partners, and the motions Bob, Spin, Swing and TimedMove. You add them to an entity and set their fields, with no code.

## Adding a starter

1. Select the entity in the hierarchy.
2. Open the **Scripts** section of the inspector.
3. Open the **Starter scripts** menu and choose a starter.
4. Edit the starter's fields under its card in the inspector. Fields are saved per entity.

Starters work with other scripts too: [visual scripts](/editor/scripting/visual-scripts) can switch a starter on or off and react to its events.

## PlatformerController

PlatformerController moves a player entity left and right with **A** and **D** or the arrow keys, and jumps with **Space**. The entity needs a physics body. It also supports HUD buttons, for touch controls.

What it does:

- **Late jump** — a jump still works for a short moment after walking off a ledge.
- **Early jump** — a jump pressed just before landing is remembered and happens on landing. A press is never lost.
- **Short hop** — letting go of jump early gives a lower jump.
- **Air jumps** — optional extra jumps before landing, such as a double jump. By default there are none, so pressing jump in mid-air does nothing.
- **Walls** — while the player pushes into the side of a platform, it falls at the normal rate instead of sticking to the wall.
- **Facing and animation** — the character turns the way it moves and plays idle, run and jump animations.

### Fields

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **On** | on | yes/no | Turn the controller off to ignore keys. Other scripts can switch it with the **Set Behaviour Enabled** node |
| **Speed** | `6.5` | units per second | Sideways speed |
| **Jump speed** | `13` | units per second | Upward speed at the start of a jump |
| **Late jump** | `0.1` | seconds | How long after walking off a ledge a jump still works |
| **Early jump** | `0.13` | seconds | How long before landing a jump press is remembered |
| **Short hop** | on | yes/no | Letting go of jump early makes a lower jump |
| **Jumps in the air** | `0` | jumps | Extra jumps allowed before landing. `1` gives a double jump |
| **Turn to face movement** | on | yes/no | Turns the character to face the way it moves |
| **Character** | empty | entity | The entity to turn and animate. Empty uses the entity the script is on |
| **Idle animation** | empty | clip name | Plays when standing still |
| **Run animation** | empty | clip name | Plays when moving on the ground |
| **Jump animation** | empty | clip name | Plays in the air |
| **Respawn below Y** | `-10` | world units | The player returns to its starting position when it falls below this height |
| **Left button** | empty | HUD button | Optional HUD button that moves left |
| **Right button** | empty | HUD button | Optional HUD button that moves right |
| **Jump button** | empty | HUD button | Optional HUD button that jumps |

Each animation field lists the clips of the **Character**. Leaving one empty keeps whatever animation is playing. If the character doesn't have the chosen clip, the Scripts inspector shows an "Animation not found" warning and the game runs without that clip.

### Events and switching it off

PlatformerController sends an event on each jump and each landing. In visual scripts, use the **On Jump** and **On Land** nodes to run actions, for example to play a sound. Use **Set Behaviour Enabled** to switch the controller on or off from another script. While it is off the player doesn't move sideways and ignores keys and buttons, but gravity still applies. See [Starter Behaviour Nodes](/editor/scripting/visual-scripts#starter-behaviour-nodes).

To react to the player being on the ground in a visual script, connect the `grounded` output of **Get Physics State** to a **Branch**. It is true only while something is under the player, moving platforms included.

### Older copies

The starter was improved after some projects already used it. Copies added earlier keep working exactly as before, with their old fields and values (speed `5`, jump `6`), and are marked **Older version** on their card. They don't get the new fields, and the **Set Behaviour Enabled**, **On Jump** and **On Land** nodes don't work with them.

To get the new version, add **PlatformerController** from the **Starter scripts** menu again. A copy added from now on is always the new version, in old projects too. Then remove the older copy.

::: tip
The new jump height is higher than the old one. If you replace an older copy in an existing level, check that your platforms are still reachable and not too close together.
:::

## Lives, Hurts and Checkpoint

Three starters work together to give a player lives. **Lives** goes on the entity that can be hurt, **Hurts** goes on whatever hurts it, and **Checkpoint** goes on the places it returns to.

- **Lives** counts lives. When the entity is hurt it loses lives, pauses, returns to its last checkpoint and is safe for a short time. When the last life goes, it is out of lives.
- **Hurts** takes lives from any entity with Lives that touches it, such as a trap.
- **Checkpoint** makes the entity the place that a toucher with Lives returns to.

Lives needs a collider on its entity, so something can touch it. Without one the Scripts inspector warns "This entity has no collider, so nothing can hurt it and it can't reach checkpoints". Hurts and Checkpoint need a physics body on their entity, or a trigger. An entity can have only one Lives script: with two, only the first works.

### Lives fields

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **Lives** | `3` | lives | How many lives the entity starts with. A whole number, at least `1` |
| **Pause after a hit (s)** | `0.65` | seconds | How long the entity is held still after a hit before it returns |
| **Safe time (s)** | `1.4` | seconds | How long the entity can't be hurt after it has returned |
| **Blink while safe** | on | yes/no | Makes the entity blink while it is safe |
| **Fall below (height)** | empty (off) | world units | Falling below this height costs a life. Empty uses **Respawn below Y** from PlatformerController, or is off without one |
| **Lives name** | `lives` | text | The name the lives left are saved under, as a Level value. Empty saves nothing |

### Hurts fields

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **Lives taken** | `1` | lives | How many lives a touch takes. A whole number, at least `1` |

### Checkpoint fields

Checkpoint has no fields.

### The pause and safe time

When Lives loses a life, the entity pauses for **Pause after a hit (s)**. During the pause its controls are off, so a player can't move. Then the entity returns to its checkpoint, and its controls come back once it has arrived. After that it is safe for **Safe time (s)**: nothing can take a life, and it blinks if **Blink while safe** is on. A touch during the pause or the safe time costs nothing. Something that is still touching when the safe time ends hurts again.

When the last life goes, the entity stays where it is with its controls off. It doesn't return. Use the **On Out Of Lives** node to decide what happens next, for example to restart the level.

### What a fall costs

When **Fall below (height)** is set, or PlatformerController has a **Respawn below Y**, falling below that height costs one life, then the entity pauses and returns like after any hit. Lives takes over from the controller's own respawn, so the player returns to its checkpoint, not always to its starting position. Falling during the safe time costs nothing: the entity returns at once.

### Where the player returns

The player returns to the last checkpoint it touched. With none, it returns to its exact starting position.

- A **solid collider** checkpoint is the centre of the top of its collider, so the player stands on it.
- A **trigger** checkpoint is the first solid ground under the trigger's centre. If there is none, it is the centre of the trigger's base.

A checkpoint is worked out each time the player returns, so a checkpoint on a moving platform sends the player to where the platform is then. A checkpoint touched during the pause, the return or after the last life is ignored.

### Lives with PlatformerController

Lives works with PlatformerController on the same entity. Lives switches the controller off during the pause and until the entity has returned, and then back on. It also takes over the controller's **Respawn below Y** as above. Without a PlatformerController the entity is simply held still during the pause.

### Show the lives on screen

Lives saves the lives left as a **Level** value named after its **Lives name**, so `lives` by default. A visual script can show it on screen:

1. Add a label to the HUD and give it a name, for example `livesCount`.
2. In a visual script, add an **On State Change** node. Set **Scope** to **Level**, not **Game**, and **Key** to the Lives name. Set the type to Number.
3. From its `action` output, run **Number To Text** on the `value` output, and send the text to **Set UI Text** with the label from **Get UI Element**.

The value is saved when the level starts and on every change, so the label shows the starting number too. With the **Game** scope the node never fires, because Lives saves its value in the Level scope.

Each entity with Lives needs its own **Lives name**, such as `lives` for the player and `lives2` for a second one. If two entities share a name, the first one saves its lives and the other keeps its own count but saves nothing, and the console warns about it.

### Things that are moved by a script

Hurts and Checkpoint notice a touch through the physics simulation, and an entity that a script moves, for example a platform that slides back and forth, can miss it. If a script moves the entity that hurts, or the one with the checkpoint, make it a trigger: turn on **Trigger** in its [Physics tab](/editor/inspector/physics#triggers), so that touching it, or being touched, is reported when the two meet.

### Walkthrough: a trap and a checkpoint

1. Select the player and add **PlatformerController**. Give it a collider in the Physics tab.
2. Add **Lives** to the player. Leave the defaults: three lives, a short pause and a safe time of `1.4` seconds.
3. Select a block in the path of the player, such as a spike strip, give it a collider and add **Hurts**. Touching it now takes one life.
4. Select a trigger on a platform further on, turn on **Trigger** in its Physics tab and add **Checkpoint**. After the player walks through it, a hit or a fall returns the player to that platform.
5. Show the number: add a label named `livesCount` to the HUD and build the **On State Change** flow above with **Scope** set to **Level**.
6. Add an **On Out Of Lives** node to a visual script on the player and connect it to **Restart Level**. Press Play and walk into the trap until the lives run out.

The Platformer level template includes this setup: a player with Lives, a trap, a checkpoint and a lives count on screen that restarts the level when the lives run out. See [Visual Scripts](/editor/scripting/visual-scripts#lives-nodes) for the nodes.

## Motions

Five starters move an entity without code: **Bob**, **Spin**, **Swing**, **TimedMove** and **PatrolBetweenPoints**. Add one from the **Starter scripts** menu and set its fields.

| Starter | What it does (the Add script menu description) |
|---------|-------------|
| **Bob** | Moves this entity gently back and forth around where you placed it. |
| **Spin** | Keeps turning this entity around one axis. |
| **Swing** | Swings this entity from side to side like a pendulum. |
| **TimedMove** | Moves this entity out and back on a timer, with a warning first. |
| **PatrolBetweenPoints** | Moves this entity back and forth through the points you add. |

### How the motions work

- **Placed pose.** A motion starts from the position and rotation the entity has when the game starts, and always moves relative to that. Bob, Swing and TimedMove return to it; Spin turns on from it.
- **Cycle.** A cycle is one full round of the motion. For Bob and Swing it is one trip to both sides and back to the start; for TimedMove it is hidden, warning, out and back, then it begins again.
- **Each side.** For Bob, **Distance** is how far the entity goes to each side of the placed position, and for Swing, **Angle** is how far it turns to each side of the placed rotation. A Distance of `0.5` therefore covers a total of `1` unit.
- **Placed rotation.** **Direction** (Bob), **Axis** (Spin and Swing), **Pivot** (Swing) and **Move by** (TimedMove) follow the entity's placed rotation. **Up**, **Forward** and **Right** mean the entity's own up, forward and right, so a tilted entity bobs, spins or moves along its own tilt, not along the world axes.
- **Colliders.** The entity's collider follows the motion, so a platform carries what stands on it and a moving trap hurts what it touches. These starters are meant for colliders with **mass `0`** (not pushed around by other bodies). A body with mass is moved by physics as well, and the two can fight.

### Start delay, switching off and pausing

Every motion has **On** and **Start delay (s)**.

- **During Start delay** the entity stays at its placed pose. The delay counts only while the motion is on, and it runs once, when the game starts.
- **While the game is paused** the motion waits and carries on from the same point when the game resumes.
- **Switched off** (clear **On**, or use the **Set Behaviour Enabled** node), Bob, Spin, Swing and PatrolBetweenPoints freeze where they are. Switched on again, they continue from that point and don't wait for the Start delay again.
- **TimedMove** behaves differently: when switched off it goes back to its placed position and then stops. When switched on again it starts again from the beginning, with its Start delay and then **Hidden**.

To put copies out of step, give each one a different **Start delay (s)**. For example, add Bob to three coins and set the delays to `0`, `0.4` and `0.8`: they rise and fall one after the other instead of all together. The same works for a row of TimedMove spikes.

### Combining motions

Bob moves the position and Spin turns the rotation, so you can add both to one entity, for example a floating, turning pickup. Two starters that both move the entity's position, such as Bob and PatrolBetweenPoints, or Bob and TimedMove, can't be told apart: the one lower in the entity's script list wins and the other has no visible effect. Spin and Swing both turn the entity, so the same applies to them. Swing with a **Pivot** other than `0, 0, 0` also moves the position.

### Bob

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **On** | on | yes/no | Turn it off to freeze the motion where it is. Other scripts can switch it too |
| **Distance** | `0.1` | world units | How far it moves to each side of the placed position. At least `0` |
| **Seconds per cycle** | `2` | seconds | How long one trip to both sides and back takes. At least `0.1` |
| **Direction** | Up | Up, Forward or Right | Which way it moves first. Follows the entity's placed rotation |
| **Start delay (s)** | `0` | seconds | Seconds to wait before the motion starts. At least `0` |

### Spin

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **On** | on | yes/no | Turn it off to freeze the motion where it is |
| **Turns per second** | `0.5` | turns per second | How fast it turns. A negative number turns the other way, and `0` doesn't turn |
| **Axis** | Up | Up, Forward or Right | What it turns around. Follows the entity's placed rotation |
| **Start delay (s)** | `0` | seconds | Seconds to wait before the motion starts. At least `0` |

### Swing

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **On** | on | yes/no | Turn it off to freeze the motion where it is |
| **Angle (°)** | `78` | degrees | How far it swings to each side of the placed rotation. At least `0` |
| **Seconds per cycle** | `3.2` | seconds | How long one swing to both sides and back takes. It is slowest at the two ends. At least `0.1` |
| **Axis** | Forward | Up, Forward or Right | What it swings around. Follows the entity's placed rotation |
| **Pivot** | `0, 0, 0` | world units | The point it swings around, measured from the entity and following its placed rotation. `0, 0, 0` swings around the entity itself |
| **Start delay (s)** | `0` | seconds | Seconds to wait before the motion starts. At least `0` |

To hang a blade from a ceiling, put the **Pivot** at the hook: for example `0, 2, 0` swings the entity around a point `2` units above it, and that point stays still.

### TimedMove

TimedMove waits, shows a short warning, comes out fully, stays out and goes back. One cycle is **Hidden**, then **Warning**, then a quick move out (`0.1` seconds), then **Out**, then a return (`0.4` seconds). It then repeats, which suits traps that pop out of the floor or a wall.

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **On** | on | yes/no | Turn it off and it goes back to its placed position, then stops |
| **Move by** | `0, 0, 0` | world units | How far it comes out, measured from the placed (hidden) position and following its placed rotation. Required: the default doesn't move anything |
| **Hidden (s)** | `1.5` | seconds | How long it waits at the placed position before each warning. At least `0` |
| **Warning (s)** | `0.55` | seconds | How long it shows the warning distance before coming out fully. At least `0` |
| **Warning distance (%)** | `25` | percent of Move by | How far it comes out during the warning. From `0` to `100` |
| **Out (s)** | `0.9` | seconds | How long it stays fully out before going back. At least `0` |
| **Start delay (s)** | `0` | seconds | Seconds to wait before the motion starts. At least `0` |

### PatrolBetweenPoints

PatrolBetweenPoints moves the entity from point to point along a route and back again.

| Field | Default | Unit | Description |
|-------|---------|------|-------------|
| **On** | on | yes/no | Turn it off to freeze the entity where it is |
| **Points** | empty | positions | The route, in order. At least `2` points are needed to move |
| **Speed (units/s)** | `2` | units per second | How fast it travels. At least `0` |
| **Roll while moving** | off | yes/no | Turns the entity like a ball as it moves, so it doesn't slide |
| **Radius** | `0.5` | world units | The radius of the ball. Only used when **Roll while moving** is on. At least `0.01` |
| **Start delay (s)** | `0` | seconds | Seconds to wait before the entity starts to move. At least `0` |

Points are positions in the space of the entity's parent.

### Older PatrolBetweenPoints copies

Copies of PatrolBetweenPoints added before these fields existed keep working exactly as before, with only **Points** and **Speed**. They don't get **On**, **Roll while moving**, **Radius** or **Start delay (s)**. To get them, add **PatrolBetweenPoints** from the **Starter scripts** menu again, set its points and remove the older copy.
