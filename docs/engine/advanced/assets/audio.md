# Audio

The Audio module provides a comprehensive system for loading and playing sounds in your game, including both ambient (non-positional) and directional (3D positional) audio.

## Import

```javascript
import { Audio, AmbientSound, DirectionalSound, AUDIO_RAMPS } from "mage-engine";
```

## Audio Ramps

```javascript
const AUDIO_RAMPS = {
  LINEAR: "LINEAR",
  EXPONENTIAL: "EXPONENTIAL",
};
```

## Loading Audio

### Using Configuration

```javascript
// In your level config
const config = {
  audio: {
    background_music: "audio/music.mp3",
    explosion: "audio/explosion.wav",
    footsteps: "audio/footsteps.mp3",
  },
};
```

### Programmatic Loading

```javascript
await Audio.load(
  {
    background_music: "/audio/music.mp3",
    explosion: "/audio/explosion.wav",
    footsteps: "/audio/footsteps.mp3",
  },
  "level1"
);
```

## Master Volume

The master volume scales every sound. It starts at `1`, and a sound's own volume also starts at `1`.

```javascript
// Set master volume (affects all sounds)
Audio.setVolume(0.8);

// Get current master volume
const volume = Audio.getVolume();
```

::: warning Quieter than before
Earlier versions started the master volume at `2` and each sound at `5`. Both now start at `1`, so games that relied on the old defaults sound quieter. Raise the volume where you need it.
:::

## Browsers Block Sound Until the First Tap

Browsers keep sound blocked until the player taps or presses a key. Until then:

- A one-shot sound you ask to play is skipped. It is not saved up and no error is logged.
- A looping sound is remembered and starts at the first tap or key press.

While the game is paused, one-shot sounds are skipped in the same way, and a looping sound starts when the game resumes.

## AmbientSound

Non-positional sound that plays equally from all directions. Perfect for background music and UI sounds.

### Constructor

```javascript
new AmbientSound(source, options);
```

`source` is the name of a loaded audio asset.

### Options

| Option             | Type      | Default | Description                    |
| ------------------ | --------- | ------- | ------------------------------ |
| `volume`           | `number`  | `1`     | The sound's own volume, 0 to 1 |
| `loop`             | `boolean` | `false` | Loop the sound                 |
| `loopStart`        | `number`  | -       | Loop start time, in seconds    |
| `loopEnd`          | `number`  | -       | Loop end time, in seconds      |
| `autoplay`         | `boolean` | `false` | Play when the sound is created |
| `reconnectOnReset` | `boolean` | -       | Reconnect after reset          |
| `name`             | `string`  | -       | Sound instance name            |

### Example

```javascript
import { AmbientSound } from "mage-engine";

// Background music
const music = new AmbientSound("background_music", {
  loop: true,
  autoplay: true,
  name: "bgm",
});

// UI click sound
const click = new AmbientSound("ui_click", {
  name: "click_sfx",
});
click.play();
```

## DirectionalSound

3D positional sound with spatial audio properties. Perfect for sound effects in the game world. It takes the same options as `AmbientSound`, plus these:

### Constructor

```javascript
new DirectionalSound(source, options);
```

### Options

| Option                   | Type     | Default | Description               |
| ------------------------ | -------- | ------- | ------------------------- |
| `coneInnerAngleDegrees`  | `number` | `360`   | Inner cone angle          |
| `coneOuterAngleDegrees`  | `number` | `0`     | Outer cone angle          |
| `coneOuterGain`          | `number` | `0`     | Volume outside outer cone |
| `maxDistance`            | `number` | `10000` | Maximum hearing distance  |
| `rolloffFactor`          | `number` | `1`     | Distance rolloff rate     |
| `refDistance`            | `number` | `1`     | Reference distance        |

### Example

```javascript
import { DirectionalSound } from "mage-engine";

// Explosion sound
const explosion = new DirectionalSound("explosion", {
  maxDistance: 100,
  rolloffFactor: 2,
  refDistance: 5,
  name: "explosion_sfx",
});

// Position and play
explosion.setPosition({ x: 10, y: 0, z: 5 });
explosion.play();
```

## Sound Methods

### Playback

`play` takes an options object. Every key is optional, and a missing or `undefined` key means the sound's own value.

```javascript
sound.play();

sound.play({
  volume: 0.5, // 0 to 1, this play only. Default: the sound's own volume
  loop: true, // Default: the sound's own loop setting
  pitch: 1.5, // Playback rate, 0.1 to 16. Default 1
  mode: "overlap", // "restart" (default) or "overlap"
  delay: 500, // Fade-in in milliseconds. Default 0
  ramp: AUDIO_RAMPS.EXPONENTIAL, // Fade-in curve. Default LINEAR
});
```

| Option   | Description |
| -------- | ----------- |
| `volume` | Volume for this play only. It does not change the sound's own volume |
| `loop`   | Loop for this play only |
| `pitch`  | Playback rate. `1` is normal, `2` is an octave up. Clamped to 0.1 to 16 |
| `mode`   | `"restart"` stops the copies that are playing and starts again. `"overlap"` adds a new copy on top, up to 8 at once; past that the oldest copy is replaced |
| `delay`  | Fade-in time in milliseconds |
| `ramp`   | Fade curve, `AUDIO_RAMPS.LINEAR` or `AUDIO_RAMPS.EXPONENTIAL` |

Playing a sound that was paused goes on from the point where it stopped.

The older form `sound.play(volume, fadeTime, rampType)` still works. It fades in over 100 ms by default and does nothing while the sound is already playing.

```javascript
// Pause, then play to go on from the same point
sound.pause();
sound.play();

// Stop and go back to the start, with an optional fade-out
sound.stop();
sound.stop(1000, AUDIO_RAMPS.LINEAR);
```

`pause()` keeps the position. `stop()` drops it, so the next `play` starts from the beginning.

### Volume

The volume is 0 to 1 and starts at `1`. `setVolume` changes the sound's own volume and keeps it for every later play, including the ones started with `play()`. A `volume` passed to `play` affects that play only.

```javascript
// Set volume
sound.setVolume(0.5);

// Get volume
const vol = sound.getVolume();
```

### Source, Loop and Autoplay

```javascript
// Switch to another loaded audio asset (stops the sound first)
sound.setSource("coin");

// Loop and autoplay settings
sound.setLoop(true);
sound.setAutoplay(true);
```

### Edit mode

`Audio.setEditMode(true)` stops the sounds of the level and keeps any sound from starting until you turn it off again. The editor uses it while you build a level.

```javascript
Audio.setEditMode(true);
Audio.setEditMode(false);
```

### Position (DirectionalSound only)

```javascript
// Set 3D position
sound.setPosition({ x: 10, y: 5, z: -3 });
```

### Lifecycle

```javascript
// Connect to audio graph
sound.connect();

// Disconnect from audio graph
sound.disconnect();

// Clean up resources
sound.dispose();
```

## Sound Properties

```javascript
// Get sound duration in milliseconds
const duration = sound.duration;

// Get sample rate
const sampleRate = sound.sampleRate;

// Get number of channels
const channels = sound.numberOfChannels;
```

## Complete Example

```javascript
import { Audio, AmbientSound, DirectionalSound, AUDIO_RAMPS } from "mage-engine";

class GameAudio {
  constructor() {
    this.sounds = {};
  }

  async init() {
    // Load all audio assets
    await Audio.load(
      {
        music: "/audio/background.mp3",
        jump: "/audio/jump.wav",
        coin: "/audio/coin.wav",
        explosion: "/audio/explosion.wav",
      },
      "game"
    );

    // Create background music
    this.sounds.music = new AmbientSound("music", {
      loop: true,
      volume: 0.8,
      name: "background_music",
    });

    this.sounds.jump = new AmbientSound("jump", { name: "jump_sfx" });

    this.sounds.coin = new DirectionalSound("coin", {
      maxDistance: 50,
      name: "coin_sfx",
    });
  }

  playMusic() {
    this.sounds.music.play({ delay: 2000, ramp: AUDIO_RAMPS.EXPONENTIAL });
  }

  stopMusic() {
    this.sounds.music.stop(2000, AUDIO_RAMPS.EXPONENTIAL);
  }

  playJump() {
    this.sounds.jump.play({ volume: 0.5 });
  }

  // Many coins in a row are all heard with "overlap"
  playCoin(position) {
    this.sounds.coin.setPosition(position);
    this.sounds.coin.play({ volume: 0.7, mode: "overlap", pitch: 1.2 });
  }
}
```

## Audio Listener

The audio listener position is automatically updated based on the camera position to ensure 3D audio works correctly.

```javascript
// Update listener position (called automatically)
Audio.updateListenerPosition();
```

## Checking Audio State

```javascript
// Check if audio context exists
if (Audio.hasContext()) {
  // Audio is initialized
}

// Check if sounds are loaded
if (Audio.hasSounds()) {
  // Sounds are ready to play
}
```

## See Also

- [Loading Assets](/engine/advanced/assets/loading.md) - Asset loading
- [Images and Textures](/engine/advanced/assets/images_and_textures.md) - Loading images
