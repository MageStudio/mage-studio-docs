# Lights

The inspector displays different properties depending on the type of light selected. This page covers the settings available for each light type.

## Common Light Properties

All lights share these base properties:

| Property | Description |
|----------|-------------|
| **Color** | The color of the emitted light |
| **Intensity** | Brightness of the light |

## Ambient Light

Ambient light provides uniform illumination to all objects in the scene regardless of their position or orientation. It has no direction and does not cast shadows.

| Property | Description |
|----------|-------------|
| **Color** | Light color |
| **Intensity** | Brightness |

::: tip
Use ambient light to set a base illumination level so that objects in shadow are not completely black.
:::

## Sun Light (Directional)

Sun light emits parallel rays in a single direction, simulating distant light sources like the sun. It supports shadow casting.

| Property | Description |
|----------|-------------|
| **Color** | Light color |
| **Intensity** | Brightness |

### Shadows

| Property | Description |
|----------|-------------|
| **Cast Shadow** | Enable/disable shadow casting. The settings below are greyed out while it is off |
| **Follow** | What the shadows follow: **The camera**, **An entity** or **Nothing**. With **An entity**, pick the entity to follow. If that entity is later removed, the shadows stay where they were |
| **Area** | Width, in units, of the square of the level that gets shadows. A smaller area gives sharper shadows |
| **Quality** | Sharpness of the shadows: **Low**, **Medium** or **High**. Higher is sharper but costs more |
| **Softness** | How soft the shadow edges are, from 0 (hard) to 1 (soft) |

Shadows only appear inside the covered square. With **The camera**, the square moves with the camera, and with **An entity** it moves with that entity, so shadows stay sharp wherever the player goes. With **Nothing** the square stays where it is. If that leaves some objects outside it, the inspector says "Some objects are too far away to have shadows". Raise **Area** or set **Follow** to **The camera**.

While a sun that casts shadows is selected, the viewport draws an outline of the covered square. In the editor the square follows the point the editor camera looks at, so you can judge shadows anywhere in the level. The outline is only an aid and doesn't appear in the game.

### Advanced

A closed **Advanced** section holds settings you rarely need:

| Property | Description |
|----------|-------------|
| **Bias** | Offset to reduce shadow artifacts (shadow acne) |
| **Near** | Where the shadows start, measured from the shadow camera |
| **Far** | Where the shadows end, measured from the shadow camera |

New suns start with **Follow** set to **The camera**, an **Area** of 40 and **Medium** quality. Suns in existing levels keep their look: they are set to **Nothing** and keep their earlier area and quality, so their shadows don't change. Camera FOV is gone for suns, because a sun has no field of view.

## Spotlight

Spotlight emits light in a cone shape from a point, like a stage light or flashlight.

| Property | Description |
|----------|-------------|
| **Color** | Light color |
| **Intensity** | Brightness |
| **Distance** | Maximum range of the light (0 = infinite) |
| **Decay** | How the light fades with distance |
| **Angle** | Width of the light cone (in radians) |
| **Penumbra** | Softness of the cone edge (0 = hard, 1 = fully soft) |
| **Cast Shadow** | Enable/disable shadow casting |
| **Shadow Map Size** | Shadow resolution |
| **Shadow Bias** | Shadow offset to reduce artifacts |

## Point Light

Point light radiates equally in all directions from a single point, like a light bulb.

| Property | Description |
|----------|-------------|
| **Color** | Light color |
| **Intensity** | Brightness |
| **Distance** | Maximum range (0 = infinite) |
| **Decay** | Rate of falloff with distance |
| **Cast Shadow** | Enable/disable shadow casting |
| **Shadow Map Size / Bias / Camera Near & Far** | Shadow quality and artifact controls |

## Hemisphere Light

Hemisphere light simulates outdoor lighting with a sky color above and a ground color below, creating a natural gradient.

| Property | Description |
|----------|-------------|
| **Sky Color** | Color from above |
| **Ground Color** | Color from below |
| **Intensity** | Brightness |
