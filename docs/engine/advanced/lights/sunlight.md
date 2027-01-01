# SunLight

The `SunLight` class creates a directional light that simulates sunlight. It emits parallel rays in a specific direction and supports shadow casting with configurable shadow maps.

## Import

```javascript
import { SunLight } from "mage-engine";
```

## Constructor

```javascript
new SunLight(options);
```

### Parameters

| Parameter | Type     | Default | Description          |
| --------- | -------- | ------- | -------------------- |
| `options` | `Object` | `{}`    | Configuration object |

### Options

| Option      | Type     | Default        | Description                     |
| ----------- | -------- | -------------- | ------------------------------- |
| `color`     | `number` | `0xffffff`     | Light color (hex)               |
| `intensity` | `number` | `0.5`          | Light intensity                 |
| `name`      | `string` | Auto-generated | Unique name for the light       |
| `position`  | `Object` | -              | Initial position `{x, y, z}`    |
| `near`      | `number` | `0.1`          | Shadow camera near plane        |
| `far`       | `number` | `100`          | Shadow camera far plane         |
| `fov`       | `number` | `75`           | Shadow camera field of view (a directional light ignores it) |
| `mapSize`   | `number` | `512`          | Shadow map resolution           |
| `bias`      | `number` | `-0.0001`      | Shadow bias to reduce artifacts |
| `shadowFollow` | `string` or `Object` | unset | What the shadow square follows: `"camera"`, `"entity"` or `"none"`, or `{ mode, target }` where `target` is the uuid of the entity to follow |
| `shadowArea` | `number` | unset | Width of the shadow square, in units. When unset, `far` sets it as before |
| `shadowSoftness` | `number` | unset | Shadow edge softness from `0` (hard) to `1` (soft) |

## Examples

### Basic SunLight

```javascript
import { SunLight } from "mage-engine";

// Create a default sun light
const sun = new SunLight();
```

### Positioned Sun

```javascript
// Sun light from above and to the side
const sun = new SunLight({
  position: { x: 10, y: 20, z: 10 },
  intensity: 1.0,
});
```

### High Quality Shadows

```javascript
// Sun with high-resolution shadows
const sun = new SunLight({
  color: 0xffffff,
  intensity: 1.0,
  position: { x: 50, y: 100, z: 50 },
  mapSize: 2048,
  near: 0.5,
  far: 200,
  bias: -0.0005,
});
```

### Shadows That Follow the Camera

```javascript
// A 40 unit square of sharp shadows that moves with the camera
const sun = new SunLight({
  position: { x: 50, y: 100, z: 50 },
  mapSize: 1024,
  shadowFollow: "camera",
  shadowArea: 40,
  shadowSoftness: 0.25,
});
```

### Warm Sunset Light

```javascript
// Orange sunset light
const sunset = new SunLight({
  color: 0xff8844,
  intensity: 0.8,
  position: { x: -100, y: 20, z: 0 },
});
```

## Methods

### Target Methods

| Method              | Description                         |
| ------------------- | ----------------------------------- |
| `setTarget(target)` | Sets the light's target (direction) |
| `getTarget()`       | Returns the current target          |

### Shadow Methods

| Method                        | Description                        |
| ----------------------------- | ---------------------------------- |
| `setShadowCameraNearFar(near, far)` | Sets shadow camera clipping planes. Also sets the square's width to `far`, unless `shadowArea` is set |
| `setShadowRange(near, far)`   | Sets near and far and keeps the square's width as it was |
| `setShadowCameraFov(fov)`     | Stored, but a directional light has no field of view |
| `setMapSize(size)`            | Sets shadow map resolution         |
| `setBias(bias)`               | Sets shadow bias                   |

### Following the Camera

By default the shadow square is centred on the light, so objects outside it have no shadow. Set a follow mode to keep the square, and the shadow detail, where the player is.

| Method                             | Description                                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `setShadowFollow(mode, target)`    | Sets `"camera"`, `"entity"` or `"none"`. For `"entity"`, `target` is an element or its uuid                    |
| `getShadowFollow()`                | Returns `{ mode, target }`, or `undefined` when no follow mode was ever set                                  |
| `resetShadowFollow()`              | Same as `setShadowFollow("none")`                                                                            |
| `setShadowArea(area)`              | Sets the width of the shadow square in units. Ignores values that are not positive numbers                   |
| `getShadowArea()`                  | Returns the area, or `undefined` when unset                                                                  |
| `setShadowSoftness(softness)`      | Sets edge softness from 0 to 1 (values outside are clamped). Switches the scene to hard shadows if needed    |
| `getShadowSoftness()`              | Returns the softness, or `undefined` when unset                                                              |
| `isInShadowArea(box)`              | Takes a THREE `Box3`. Returns `false` only when the box lies entirely outside the covered volume             |
| `setShadowOutlineVisible(visible)` | Shows or hides an outline of the covered square. Needs `addHelpers()`                                        |
| `isShadowOutlineVisible()`         | Returns whether the outline is requested                                                                     |

With `"camera"` the square is centred half an area in front of the camera. With `"entity"` it is centred on that entity, and if the entity is destroyed the square stays where it last was. The square moves in whole shadow pixels, so the edges of things that stand still do not shimmer.

`Lights.setShadowFocus(getter)` replaces the point a `"camera"` sun centres on. The getter returns `{ x, y, z }`, or pass `null` to go back to the camera. The editor uses it so that shadows follow the point the editor camera looks at.

```javascript
import { SunLight, Lights } from "mage-engine";

const sun = new SunLight({ position: { x: 50, y: 100, z: 50 } });

sun.setShadowFollow("entity", player);
sun.setShadowArea(36);
sun.setShadowSoftness(0.3);

// Is this mesh's box still covered by shadows?
const covered = sun.isInShadowArea(box);
```

### Inherited Methods

| Method                          | Description                    |
| ------------------------------- | ------------------------------ |
| `setIntensity(value)`           | Sets light intensity           |
| `getIntensity()`                | Returns current intensity      |
| `setColor(color)`               | Sets light color               |
| `getColor()`                    | Returns current color          |
| `setPosition(position)`         | Sets light position            |
| `getPosition()`                 | Returns position               |
| `setCastShadow(value)`          | Enables/disables shadows       |
| `getCastShadow()`               | Returns shadow casting state   |
| `animateIntensity(value, time)` | Tweens intensity               |
| `on(time)`                      | Turns light on with animation  |
| `off(time)`                     | Turns light off with animation |

## Examples

### Setting Target

```javascript
const sun = new SunLight({ position: { x: 50, y: 100, z: 50 } });

// Point light at specific location
sun.setTarget({ x: 0, y: 0, z: 0 });
```

### Configuring Shadows

```javascript
const sun = new SunLight();

// Enable shadows
sun.setCastShadow(true);

// Configure shadow quality
sun.setMapSize(2048);
sun.setShadowCameraNearFar(1, 500);
sun.setBias(-0.001);
```

### Day/Night Cycle

```javascript
const sun = new SunLight({
  color: 0xffffff,
  intensity: 1.0,
  position: { x: 0, y: 100, z: 0 },
});

// Animate to sunset
sun.setColor(0xff6644);
sun.animateIntensity(0.3, 5000);
sun.setPosition({ x: -100, y: 10, z: 0 });
```

## Technical Details

- Wraps THREE.js `DirectionalLight`
- Automatically creates and manages a target object
- Shadow casting enabled when scene shadows are enabled
- Includes DirectionalLightHelper and CameraHelper for debugging

## Shadow Quality Tips

| Map Size | Quality   | Performance |
| -------- | --------- | ----------- |
| 512      | Low       | Fast        |
| 1024     | Medium    | Good        |
| 2048     | High      | Slower      |
| 4096     | Very High | Slowest     |

## See Also

- [AmbientLight](/engine/advanced/lights/ambientlight.md) - For uniform illumination
- [HemisphereLight](/engine/advanced/lights/hemispherelight.md) - For sky/ground simulation
- [PointLight](/engine/advanced/lights/pointlight.md) - For point source lighting
