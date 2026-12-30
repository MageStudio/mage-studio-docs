---
description: "Ready-made behaviours you add to an entity from the Scripts inspector, and every field of the PlatformerController starter."
---

# Starter Scripts

Starter scripts are ready-made behaviours for common game needs, such as platformer and top-down controllers, Follow Target, Patrol Between Points, Take Damage and Flash, and Simple Collectible. You add them to an entity and set their fields, with no code.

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
