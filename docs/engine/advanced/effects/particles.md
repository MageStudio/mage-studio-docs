# Particles

The Particles system allows you to create dynamic visual effects like fire, explosions, rain, snow, and custom particle emitters.

::: tip Since v3.24.0
All particle emitters run exclusively on the [Proton](https://github.com/drawcall/three.proton) engine, and every emitter supports serialization: emitters are included when a scene is exported via `toJSON()` and are recreated on import. This is what allows particles to be edited and saved from the Mage Studio editor.
:::

## Import

```javascript
import { Particles, PARTICLES, Proton } from 'mage-engine';
```

## Built-in Particle Types

```javascript
export const PARTICLES = {
    RAIN: "rain",
    EXPLOSION: "explosion",
    FOUNTAIN: "fountain",
    FIRE: "fire",
    SNOW: "snow",
    TRAIL: "trail",
    BURST: "burst"
};
```

---

## Adding Particles

### `Particles.add(type, options)`

Add a particle emitter to the scene.

| Parameter | Type | Description |
|-----------|------|-------------|
| `type` | `string` | Particle type from `PARTICLES` constant or custom emitter name |
| `options` | `object` | Emitter-specific options |

**Returns:** `ParticleEmitter` instance

---

## Emitter Methods

```javascript
emitter.emit(duration, life)    // Start emitting
emitter.stop()                  // Stop emitting
emitter.play({ position })      // Play the effect, optionally at a world position
emitter.setPosition(position)   // Move emitter { x, y, z }
emitter.dispose()               // Remove and cleanup
emitter.uuid()                  // Get unique ID
emitter.isSystemDead()          // Check if finished
```

### Emit Duration

- `'once'` - Emit once and stop
- `Infinity` - Emit continuously
- `number` - Emit for specified milliseconds

---

## Playing and Stopping

::: tip Since v4.3.0
Every effect has `play()` and `stop()`.
:::

```javascript
effect.play();                              // play where the effect is placed
effect.play({ position: { x: 4, y: 1, z: 0 } }); // play at a world position
effect.stop();
```

`position` is optional and is in world space. `play()` follows the effect's emit mode:

| Emit mode | What `play()` does | What `stop()` does |
|-----------|--------------------|--------------------|
| Burst (the [Burst](#burst-effect) effect, or another effect set to the burst mode) | Shows one burst. With a position, the burst appears there and the placed effect does not move | Nothing for the Burst effect: pieces already in the air finish. For other effects, stops emitting |
| Continuous | Starts emitting and keeps going until `stop()`. With a position, it starts there, and playing it again moves it. Without a position, a running effect goes back to its placed position | Stops emitting; particles already alive finish |
| Timed | Emits for the effect's duration. With a position, it starts there, and playing again restarts the time at the new position | Stops emitting; particles already alive finish |

---

## Burst Effect

Creates short bursts of coloured pieces, such as a coin pickup or a hit spark. Each `play()` shows one burst. Pieces fly off in random directions, mostly upwards, fall under gravity and shrink away. Everything alive in an effect is drawn with a single draw call, so bursts stay cheap on phones.

```javascript
const sparkle = Particles.add(PARTICLES.BURST, {
    color: '#ffd166',
    amount: 12,
    force: 6,
    fall: 16,
    lifetime: 0.5,
    size: 0.16
});

sparkle.play({ position: { x: 2, y: 1, z: 0 } });
```

| Option | Default | Range | Unit | Description |
|--------|---------|-------|------|-------------|
| `color` | `'#ffd166'` | any colour | | Colour of the pieces |
| `amount` | `12` | 1 to 100, whole numbers | pieces | Pieces in one burst |
| `force` | `6` | 0 to 100 | units per second | Top starting speed of a piece (each piece starts at half to all of it) |
| `fall` | `16` | 0 to 100 | units per second squared | How fast the pieces are pulled down |
| `lifetime` | `0.5` | 0.1 to 10 | seconds | How long a burst lasts |
| `size` | `0.16` | 0.01 to 10 | units | Size of a piece |
| `autoEmit` | `false` | | | Play one burst when the level starts |

Values outside a range are clamped, and values that are not numbers fall back to the default.

- **Up to 10 bursts per effect show at once.** Bursts played close together all show in full. After that, each new burst ends the oldest one early.
- `stop()` does nothing: pieces already in the air always finish.
- Moving the effect does not move pieces already in the air.
- Bursts pause with the game and are cleared when the level restarts.
- `autoEmit` only takes effect when passed as an option; setting it later with `setAutoEmit()` stores the value but plays nothing.

The `Burst` settings also have getters and setters: `setColor`, `setAmount`, `setForce`, `setFall`, `setLifetime` and `setSize`, with matching `get` methods.

---

## Fire Effect

Creates a flame effect with rising particles.

```javascript
const fire = Particles.add(PARTICLES.FIRE, {
    texture: 'fireTexture',     // Optional texture name
    direction: { x: 0, y: 1, z: 0 },  // Direction (default: up)
    size: 20,                   // Particle size (default: 20)
    strength: 100,              // Emission rate (default: 100)
    colors: ['#ff4500', '#ffd700'],   // Color gradient
    name: 'campfire'            // Optional name
});

fire.emit(Infinity);
fire.setPosition({ x: 0, y: 0, z: 0 });
```

### Example: Campfire

```javascript
import { Particles, PARTICLES, PALETTES } from 'mage-engine';

class CampfireLevel extends Level {
    onCreate() {
        const fire = Particles.add(PARTICLES.FIRE, {
            texture: 'flame',
            strength: 50,
            size: 5,
            colors: [
                PALETTES.FRENCH.WATERFALL,
                PALETTES.FRENCH.PARADISE_GREEN
            ]
        });
        
        fire.emit(Infinity);
        fire.setPosition({ x: 0, y: 0, z: 0 });
    }
}
```

---

## Explosion Effect

Creates a burst of particles for impacts and explosions.

```javascript
const explosion = Particles.add(PARTICLES.EXPLOSION, {
    texture: 'sparkTexture',    // Optional texture
    hasDebris: true,            // Add debris particles (default: false)
    size: 4                     // Particle size (default: 4)
});

// Fire once
explosion.emit('once');
explosion.setPosition({ x: 10, y: 0, z: 5 });
```

### Example: Impact Effect

```javascript
onBulletHit(position) {
    const impact = Particles.add(PARTICLES.EXPLOSION, {
        texture: 'spark',
        hasDebris: true,
        size: 2
    });
    
    impact.setPosition(position);
    impact.emit('once');
    
    // Cleanup after animation
    setTimeout(() => impact.dispose(), 2000);
}
```

---

## Trail Effect

Creates particles that follow a moving object.

```javascript
const trail = Particles.add(PARTICLES.TRAIL, {
    texture: 'smokeTexture',    // Optional texture
    size: 4                     // Particle size (default: 4)
});

trail.emit(Infinity);
```

### Example: Projectile Trail

```javascript
class Projectile extends Sphere {
    constructor() {
        super(0.5, 0xff0000);
        
        this.trail = Particles.add(PARTICLES.TRAIL, {
            texture: 'smoke',
            size: 2
        });
        this.trail.emit(Infinity);
    }
    
    update(dt) {
        // Move projectile
        const pos = this.getPosition();
        pos.x += this.velocity.x * dt;
        this.setPosition(pos);
        
        // Update trail position
        this.trail.setPosition(pos);
    }
    
    dispose() {
        this.trail.dispose();
        super.dispose();
    }
}
```

---

## Rain Effect

Creates falling rain particles.

```javascript
const rain = Particles.add(PARTICLES.RAIN, {
    texture: 'raindrop',
    size: 1,
    strength: 500,
    area: { x: 100, z: 100 }    // Coverage area
});

rain.emit(Infinity);
rain.setPosition({ x: 0, y: 50, z: 0 });
```

---

## Snow Effect

Creates falling snow particles.

```javascript
const snow = Particles.add(PARTICLES.SNOW, {
    texture: 'snowflake',
    size: 2,
    strength: 200,
    area: { x: 100, z: 100 }
});

snow.emit(Infinity);
```

---

## Fountain Effect

Creates upward spraying particles that fall back down.

```javascript
const fountain = Particles.add(PARTICLES.FOUNTAIN, {
    texture: 'water',
    size: 3,
    strength: 80,
    height: 10,
    colors: ['#0077be', '#87ceeb']
});

fountain.emit(Infinity);
fountain.setPosition({ x: 0, y: 0, z: 0 });
```

---

## Custom Particle Emitters

Create custom emitters using Proton for full control.

```javascript
import { ProtonParticleEmitter, Proton } from 'mage-engine';

class CustomEmitter extends ProtonParticleEmitter {
    constructor(options) {
        super({
            rate: new Proton.Rate(
                new Proton.Span(10, 15),    // Particles per emission
                new Proton.Span(0.05, 0.1)  // Time between emissions
            ),
            texture: options.texture,
            color: options.color || '#ffffff',
            initializers: [
                new Proton.Mass(1),
                new Proton.Life(1, 2),
                new Proton.Radius(10, 20),
                new Proton.Position(new Proton.SphereZone(10)),
                new Proton.Velocity(
                    new Proton.Span(2, 4),
                    new Proton.Vector3D(0, 1, 0)
                )
            ],
            behaviours: [
                new Proton.Scale(new Proton.Span(2, 2.5), 0),
                new Proton.G(1),  // Gravity
                new Proton.Color('#ff0000', '#0000ff'),  // Color over life
                new Proton.Alpha(1, 0)  // Fade out
            ]
        });
    }
}

// Register custom emitter
Particles.registerEmitter('myCustomEmitter', CustomEmitter);

// Use it
const custom = Particles.add('myCustomEmitter', { 
    texture: 'particle',
    color: '#ff00ff'
});
custom.emit(Infinity);
```

---

## Proton Initializers

Control particle starting properties:

| Initializer | Description |
|------------|-------------|
| `Proton.Mass(min, max)` | Particle mass |
| `Proton.Life(min, max)` | Lifetime in seconds |
| `Proton.Radius(min, max)` | Starting size |
| `Proton.Position(zone)` | Spawn area |
| `Proton.Velocity(speed, direction)` | Initial velocity |

## Proton Behaviours

Control particle changes over lifetime:

| Behaviour | Description |
|-----------|-------------|
| `Proton.Scale(start, end)` | Size change |
| `Proton.Alpha(start, end)` | Opacity change |
| `Proton.Color(start, end)` | Color change |
| `Proton.G(gravity)` | Gravity effect |
| `Proton.Force(x, y, z)` | Constant force |

---

## Complete Example

```javascript
import { 
    Level, 
    Particles, 
    PARTICLES, 
    Cube 
} from 'mage-engine';

class ParticleDemo extends Level {
    onCreate() {
        // Create a torch
        const torch = new Cube(1, 0x8b4513);
        torch.setPosition({ x: 0, y: 0, z: 0 });
        
        // Add fire to torch
        this.fire = Particles.add(PARTICLES.FIRE, {
            texture: 'flame',
            size: 3,
            strength: 30
        });
        this.fire.setPosition({ x: 0, y: 1, z: 0 });
        this.fire.emit(Infinity);
    }
    
    onDestroy() {
        this.fire.dispose();
    }
}
```

---

## Performance Tips

- Limit particle count for mobile devices
- Use smaller textures for particles
- Dispose emitters when not needed
- Use `'once'` emission for one-shot effects
- Use [Burst](#burst-effect) for frequent, short effects such as pickups
- Consider pooling for frequently spawned effects

## See Also

- [Trails Script](/engine/advanced/scripting/builtin/trails.md) - Attach trails to elements
- [PostProcessing](/engine/advanced/effects/postprocessing.md) - Visual effects
- [Images and Textures](/engine/advanced/assets/images_and_textures.md) - Loading particle textures
