# Physics

## What is Mage Physics?

Mage includes a physics simulation powered by [Ammo.js](https://github.com/kripken/ammo.js/), a JavaScript port of the Bullet physics engine. This lets you create realistic collisions, gravity, rigid body dynamics, and physical interactions in your games.

**Physics in Mage enables:**
- Gravity and forces on objects
- Collision detection between entities
- Realistic rigid body dynamics (bouncing, rolling, stacking)
- Kinematic platforms that carry other bodies
- Character and vehicle physics

---

## Enabling Physics

Enable physics in your configuration:

```javascript
const config = {
    physics: {
        enabled: true,
        path: './ammo.js',                  // Path to the physics worker
        gravity: { x: 0, y: -30, z: 0 },    // World gravity (default)
        fixedTimeStep: 1 / 60,              // Simulation step (seconds)
        maxSubSteps: 3                      // Substeps per frame to catch up
    }
};

Router.start(config, assets);
```

::: warning
Physics runs in a Web Worker for performance. Make sure the worker script is accessible at the specified `path`.
:::

::: tip Since v3.25.3
When you request [Third Person Controls](/engine/advanced/controls/third.md) with `physicsEnabled: true`, the engine enables physics on demand — you don't need to enable it upfront in your configuration.
:::

### Per-level overrides

Different levels can override any of the physics fields above. The engine deep-merges the common physics config with the active level's overrides — only the keys you specify are replaced:

```javascript
const config = {
    physics: {
        enabled: true,
        gravity: { x: 0, y: -30, z: 0 }
    },
    levels: {
        '/moon':  { physics: { gravity: { y: -1.6 } } },
        '/space': { physics: { gravity: { y: 0 } } }
    }
};
```

See [Per-Level Configuration](/engine/advanced/configuration#per-level-configuration) for the full mechanism.

---

## How Physics Works

### The Physics Loop

```
Main Thread                    Worker Thread
─────────────                  ─────────────
Game Loop ──────► Sync ──────► Physics Step
                                    │
                                    ▼
Display ◄────────────────── Transform Updates
```

1. Your game sets positions, applies velocities
2. The physics worker simulates the next step
3. Transforms are synced back to Three.js objects

### Bodies and Colliders

Every physics-enabled element has:
- **Body** - The physics representation (mass, velocity, forces)
- **Collider** - The collision shape, derived from the element's bounding box (or set explicitly)

---

## Adding Physics to Elements

### Basic Rigid Bodies

```javascript
import { Cube, Scene } from 'mage-engine';

class GameLevel extends Level {
    onCreate() {
        // Create a cube with physics
        const box = new Cube(2, 2, 2);
        box.setPosition({ x: 0, y: 10, z: 0 });

        // Enable physics — set a mass to make it dynamic
        box.enablePhysics({
            mass: 1,
            colliderType: 'BOX'
        });

        // The cube will now fall due to gravity!
    }
}
```

::: warning Since v3.25.5
Bodies without an explicit `mass` default to **static** (`mass: 0`). If you want an object to fall or react to forces, always set a `mass` greater than `0` — previously the default was `1` (dynamic).
:::

### Collider Types

| Collider Type | Use Case |
|---------------|----------|
| `BOX` | Crates, buildings, walls, floors (default) |
| `SPHERE` | Balls, projectiles |
| `PLAYER` | Character capsules (used by Third Person Controls) |
| `VEHICLE` | Cars and other vehicles |
| `MODEL_SHAPE` | Imported models — wraps the model's geometry in a convex hull (since v3.29.0) |
| `NONE` | No shape of its own — a frame that hosts physics-enabled children (since v3.28.2) |

```javascript
// Sphere for a ball
ball.enablePhysics({ mass: 0.5, colliderType: 'SPHERE' });

// Static floor (mass defaults to 0)
ground.enablePhysics({ colliderType: 'BOX' });

// Imported model — collider follows the mesh's convex hull
statue.enablePhysics({ colliderType: 'MODEL_SHAPE' });
```

::: tip Model colliders
`MODEL_SHAPE` builds a **convex** hull around the model's geometry. Because it's convex, concave detail is lost — an archway is filled in, a staircase becomes a ramp. To keep openings and concavities, use [collision variants](#collision-variants).
:::

Collider sizes are computed automatically from the element's bounding box (in world space since v3.25.8). You can override the size explicitly:

```javascript
crate.enablePhysics({
    mass: 1,
    colliderType: 'BOX',
    colliderWidth: 2,
    colliderHeight: 1,
    colliderLength: 2
});

ball.enablePhysics({
    mass: 0.5,
    colliderType: 'SPHERE',
    colliderRadius: 0.75
});
```

::: tip
Since v3.25.7 you can also override `element.boundingBox` with your own `Box3` — automatic collider sizing will use it. See [Element](/engine/advanced/core/element.md).
:::

---

## Common Workflows

### Creating a Floor

```javascript
const floor = new Cube(100, 1, 100);
floor.setPosition({ y: -0.5 });
floor.enablePhysics({ colliderType: 'BOX' });  // mass defaults to 0 = static
```

### Dropping Objects

```javascript
for (let i = 0; i < 10; i++) {
    const box = new Cube(1, 1, 1);
    box.setPosition({
        x: Math.random() * 10 - 5,
        y: 10 + i * 2,
        z: Math.random() * 10 - 5
    });
    box.enablePhysics({ mass: 1, colliderType: 'BOX' });
}
```

### Setting Velocities

```javascript
// Set linear velocity directly
object.setLinearVelocity({ x: 10, y: 0, z: 0 });
object.getLinearVelocity();

// Spin an object
object.setAngularVelocity({ x: 0, y: 5, z: 0 });
object.getAngularVelocity();
```

### Player Characters

For physics-driven characters, use [Third Person Controls](/engine/advanced/controls/third.md) — the engine creates a `PLAYER` capsule body for the target, handles movement, jumping, and ground detection for you:

```javascript
import { Controls } from 'mage-engine';

const control = await Controls.setThirdPersonControls({
    target: character,
    physicsEnabled: true,
    speed: 2,
    jumpSpeed: 2
});
```

#### What the engine reports

Two readings come straight from the simulation (corrected in `v4.3.0`, for every project):

- `getPhysicsState("grounded")` is `true` only while the player's capsule touches something below it, such as a floor or a moving platform. It is `false` in the air, including at the top of a jump, and for the step right after a jump starts.
- `getLinearVelocity()` returns the body's real speed, updated on every physics step. It no longer returns the last speed set with `setLinearVelocity()`.

```javascript
if (character.getPhysicsState("grounded")) {
    // standing on something
}

const { y } = character.getLinearVelocity(); // real vertical speed
```

#### Player state options

A script that drives a `PLAYER` body itself sends these options with `Physics.updateBodyState(element, state)`. All are off unless set.

| Option | Description |
|--------|-------------|
| `stopAtWalls` | While the player touches a wall in the direction it pushes, the sideways speed into that wall is dropped, so the player falls at the normal rate instead of being held up by friction. Walking along a wall and low steps are not affected |
| `jumpSetsVelocity` | A jump sets the vertical speed to `jumpSpeed` instead of adding an impulse, so the jump has the same height whether the player was rising, standing or falling |
| `jumpCut` | Cuts the rising speed once, for a lower jump when the button is let go early. Give a number (the factor applied to a rising speed) or `{ above, factor }`, which cuts only when the rising speed is over `above`. For example `{ above: 4, factor: 0.45 }` leaves 45% of the rising speed. The request is kept until the next physics step and then cleared |

```javascript
Physics.updateBodyState(character, {
    movement: { right: true },
    cameraDirection: { x: 1, y: 0, z: 0 },
    speed: 6.5,
    jump: true,
    jumpSpeed: 13,
    stopAtWalls: true,
    jumpSetsVelocity: true,
});

// later, when the jump button is released
Physics.updateBodyState(character, { jumpCut: { above: 4, factor: 0.45 } });
```

---

## Physics Properties

### Body Properties

| Property | Description | Default |
|----------|-------------|---------|
| `mass` | Weight in kg (0 = static) | 0 |
| `colliderType` | `BOX`, `SPHERE`, `PLAYER` or `VEHICLE` | `BOX` |
| `kinematic` | Script-driven body that pushes dynamic bodies | `false` |
| `trigger` | Things pass through; see [Triggers](#triggers) | `false` |
| `friction` | Surface friction | 1 |
| `restitution` | Bounciness (dynamic bodies) | 0.9 |
| `damping` | `{ linear, angular }` resistance (dynamic bodies) | `{ linear: 0.2, angular: 0.2 }` |
| `ccdRadius` | Continuous collision detection radius (fast-moving dynamic bodies) | 0 |
| `colliderWidth` / `colliderHeight` / `colliderLength` / `colliderRadius` | Explicit collider size overrides | auto |

```javascript
ball.enablePhysics({
    mass: 0.5,
    colliderType: 'SPHERE',
    friction: 0.1,       // Slippery
    restitution: 0.9     // Very bouncy
});
```

### Kinematic Bodies

Kinematic bodies (since v3.27.4) are controlled by your code but still push and carry dynamic bodies — perfect for moving platforms:

```javascript
// Moving platform
platform.enablePhysics({
    mass: 0,
    colliderType: 'BOX',
    kinematic: true
});

// Move the platform from a script — riders are carried along
platform.setPosition({ y: Math.sin(time) * 5 });
```

::: tip
A static body is automatically promoted to kinematic the first time a script moves or rotates it, so forgetting the flag won't freeze your platform.
:::

### Compound Bodies

Since v3.28.0, when a physics-enabled element has physics-enabled children attached to it, the engine builds a single **compound body**: the parent's collider plus one collider per child, welded together. Moving or rotating the parent carries every child collider with it, and compound bodies are rebuilt automatically when elements are reparented at runtime.

```javascript
platform.enablePhysics({ mass: 0, kinematic: true });
bumper.enablePhysics({});      // child of platform → welded into the platform's body
platform.add(bumper);
```

---

## Collision Variants

A single `MODEL_SHAPE` collider is convex, so it fills in a model's concavities — an archway becomes solid, a staircase becomes a ramp. Since **v3.31.0**, a model can carry **collision variants**: precomputed sets of convex hulls that together approximate the concave shape, preserving doorways, arches, and gaps.

Variants are shipped as model asset dependencies keyed `collision:<variant>` and are loaded automatically. Select which variant a placed instance uses with the `collisionVariant` option:

```javascript
statue.enablePhysics({
    colliderType: 'MODEL_SHAPE',
    collisionVariant: 'detailed',   // matches a "collision:detailed" dependency
    mass: 0
});
```

Each hull in the selected set becomes a leaf of the element's [compound body](#compound-bodies), and every leaf reports contacts under the model's own UUID. If no variant is selected (or the named one isn't found), the element falls back to a single computed convex hull.

::: tip
In the [Mage Studio editor](/editor/inspector/physics#collision-variants), collision variants are generated from a model in the asset inspector's **Collision** tab and selected per instance in the physics inspector — you rarely author the `collision:<variant>` assets by hand.
:::

---

## Collision Detection

### Physics Collision Events

Bodies in the physics simulation emit a collision event when they touch:

```javascript
import { PHYSICS_EVENTS } from 'mage-engine';

element.addEventListener(PHYSICS_EVENTS.ELEMENT.COLLISION, ({ data }) => {
    // data.contacts: [{ distance, elements: [{ uuid, velocity, worldPos, localPos }, …] }]
});
```

By default only pairs involving a dynamic (moving) body report contacts — two static bodies never do. To make a static body report overlaps, opt it in with `collisionEvents` (since **v3.29.0**):

```javascript
sensor.enablePhysics({
    colliderType: 'BOX',
    mass: 0,
    collisionEvents: true   // static body now reports overlaps (events only, no physical response)
});
```

::: warning
`collisionEvents` gives you overlap **events only** — there is no solver response between two static bodies. It does not make static objects push each other.
:::

::: tip
To know when something enters or leaves an area, use a [trigger](#triggers) instead: it reports one event when something comes in and one when it goes out, rather than a contact on every step.
:::

### Ray Colliders

Elements can also detect collisions using ray-based colliders:

Elements detect collisions using ray-based colliders:

```javascript
import { constants } from 'mage-engine';

const { VECTOR_FRONT, VECTOR_DOWN, DOWN } = constants;

// Set up colliders in the directions you care about
player.setColliders(
    [VECTOR_FRONT, VECTOR_DOWN],
    [{ near: 0.5 }, { near: 0.5 }]
);

// Check all colliders — dispatches a collision event when something is hit
const collisions = player.checkCollisions();

// Or check a single direction (e.g. ground detection)
const ground = player.isCollidingOnDirection(DOWN);
```

Each collider accepts `near`, `far` (default `10`), `offset` (`{ x, y, z }`) and `debug` options. Available direction vectors: `VECTOR_UP`, `VECTOR_DOWN`, `VECTOR_LEFT`, `VECTOR_RIGHT`, `VECTOR_FRONT`, `VECTOR_BACK`.

Collision state for physics bodies is also available via the physics state:

```javascript
element.getPhysicsState();  // includes collision information from the simulation
```

---

## Triggers

A trigger is a collider that things pass through. It has no solid shape, so it never pushes, blocks or slows anything, and it tells you once when something enters and once when something leaves. Use triggers for coins, checkpoints, finish lines, damage zones and similar areas.

Triggers are available since **v4.3.0**. Turn an element into a trigger with the `trigger` option:

```javascript
import { Cube, PHYSICS_EVENTS } from 'mage-engine';

const zone = new Cube(4);
zone.setPosition({ x: 0, y: 2, z: 0 });
zone.enablePhysics({ colliderType: 'BOX', trigger: true });

zone.addEventListener(PHYSICS_EVENTS.ELEMENT.TRIGGER.ENTER, ({ data }) => {
    console.log('entered', data.other, data.otherUuid);
});

zone.addEventListener(PHYSICS_EVENTS.ELEMENT.TRIGGER.LEAVE, ({ data }) => {
    console.log('left', data.otherUuid);
});
```

The `trigger` option works with the `BOX`, `SPHERE` and `MODEL_SHAPE` colliders. With `PLAYER`, `VEHICLE` or `NONE` it has no effect: the element stays a normal solid collider. This is about the trigger itself. A `PLAYER` or a `VEHICLE` can still be the visitor that enters a trigger. A trigger has no mass and does not fall, but you can move it from scripts or animations, and it follows its parent.

### Events

| Event | When it fires |
|-------|---------------|
| `PHYSICS_EVENTS.ELEMENT.TRIGGER.ENTER` | Something has come into the trigger. Fires once per visitor |
| `PHYSICS_EVENTS.ELEMENT.TRIGGER.LEAVE` | Something that was inside has left. Fires once per visitor |

Both events are dispatched on the trigger element. The event's `data` holds:

| Field | Description |
|-------|-------------|
| `other` | The element that entered or left, or `null` if it no longer exists (it was destroyed) |
| `otherUuid` | The UUID of that element. Always set, even when `other` is `null` |

### What counts as entering

- Dynamic bodies, kinematic bodies, `PLAYER` colliders and vehicles count, even if the trigger itself has mass 0.
- A mass-0 body counts once a script has moved it.
- Other triggers do not count, and neither do static bodies that never move.
- Things already inside the trigger when the level starts count as entering, and fire `ENTER` once the level has started.
- A trigger moved onto something that stands still fires `ENTER` for it.
- A visitor that is destroyed or has its physics disabled while inside counts as leaving, so `LEAVE` fires and `other` is `null` if it was destroyed.
- A trigger ignores its own parents: an element never triggers the events of a trigger attached below it.

::: warning
Overlap is checked once per physics step. Something very fast can cross a thin trigger between two steps and never be noticed. Make the trigger thicker, or slow the object down.
:::

### Checking and disabling

```javascript
zone.isTrigger();        // true: physics is enabled, `trigger` is on and the collider supports it

zone.disablePhysics();   // switch the collider off; everything inside leaves
zone.enablePhysics();    // switch it back on with the options it had
```

`isTrigger()` returns `false` when physics isn't enabled on the element, when `trigger` is off, or when the collider type doesn't support triggers.

`disablePhysics()` removes only the physics body: the element stays in the scene, with its children and its physics options. Calling `enablePhysics()` with no arguments afterwards reuses the stored options.

- **Disabling a trigger** makes every visitor inside leave: `LEAVE` fires once for each.
- **Destroying a trigger** fires no `LEAVE` events, since the trigger is gone along with its listeners.

---

## Performance Tips

1. **Use simple colliders** - `BOX` and `SPHERE` are fastest
2. **Limit dynamic objects** - Static objects are cheap
3. **Prefer kinematic over dynamic** for script-driven movers
4. **Use `ccdRadius` sparingly** - Only for fast-moving objects that tunnel through walls
