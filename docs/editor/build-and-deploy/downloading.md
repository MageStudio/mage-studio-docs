---
description: "Download your Mage Studio game as a .zip and host it yourself on itch.io, Netlify, GitHub Pages or your own server, including the itch.io limits."
---

# Downloading your game

Instead of deploying to a Mage Studio URL, you can download your game as a .zip and host it yourself, on itch.io, Netlify, GitHub Pages or your own server.

## Exporting a zip

1. Make sure you have a successful build (see [Building](/editor/build-and-deploy/building)). If you have none, the tab offers a **Build now** button.
2. Click **Publish** in the top toolbar and open the **Download** tab.
3. Select the **build** to export. You can pick any successful build, not just the latest.
4. Choose a **start level**. This is the level that loads first when a player opens `index.html`.
5. Check the **What's inside** summary, then click **Download**.

The button shows **Preparing zip…** with a percentage while the file is made. You can cancel while it is preparing. When it finishes, your browser downloads the file and the modal closes.

::: tip
Builds made before downloads were supported can't be exported. If the tab says so, click **Build now** and download the new build.
:::

## What's inside the zip

The summary in the Download tab lists the file name, the files at the root and each top-level folder with its file count. The zip contains:

- `index.html`, the page that loads your game and starts it on the level you chose
- `manifest.json`, a description of the build
- `builds/`, the game bundle and the physics library
- `snapshot/`, one scene file per level
- asset folders such as `models/`, `textures/` and `audio/`, with your project's assets

The zip is built the same way every time: exporting the same build, start level and file name again gives you an identical file.

## Hosting the zip

Unzip the file and serve the folder over http. Opening `index.html` straight from disk (a `file://` address) does not work, because browsers block the scripts the game loads.

For a quick local test, run any static file server in the unzipped folder, for example:

```bash
npx http-server .
```

Then open the address it prints. Because all paths in the game are relative, you can put the folder anywhere on a host, including under a sub-path.

## Uploading to itch.io

1. Create a new project on itch.io.
2. Set **Kind of project** to **HTML**.
3. Upload the .zip you downloaded and tick **This file will be played in the browser**.
4. Save and view your page.

### itch.io limits

itch.io applies limits to browser games. A game over any of them will not upload or run correctly there:

| Limit | Value |
|-------|-------|
| Number of files | 1,000 |
| Size unpacked | 500 MB |
| Size of a single file | 200 MB |
| Path length | 240 characters |

If your zip goes over a limit, the Download tab shows a warning naming it. The download still works and the zip runs on other hosts. To fit itch.io, remove large unused assets from your project, then make a new build and export again.
