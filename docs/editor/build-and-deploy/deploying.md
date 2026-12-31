---
description: "Publish a build from the editor to a public play.mage.studio URL, update it later, list it in the gallery and manage its status."
---

# Deploying

Once you have a successful build, you can deploy it to the cloud to make your game playable via a public URL.

## Publishing your game {#sharing-your-game}

Click the **Publish** button in the top toolbar to open the **Publish your game** dialog. It has two tabs: **Play online**, where you create or update a deployment, and **Download**, where you get your game as a .zip to host yourself. This page covers **Play online**. For the other tab, see [Downloading your game](/editor/build-and-deploy/downloading).

### Creating a New Deployment

When publishing for the first time:

1. Click **Publish** in the top toolbar and stay on the **Play online** tab
2. Select the **build** you want to deploy from the build selector
3. Choose a **start level** — the level that loads first when a player opens your game
4. Optionally turn on **List in the gallery** (see [Listing in the gallery](#listing-in-the-gallery))
5. Click **Publish**

Your game will be available at a URL in the format:

```
https://{deployment-name}.play.mage.studio
```

### Updating an Existing Deployment

To update a deployed game with a new build:

1. Click **Publish** in the top toolbar and stay on the **Play online** tab
2. The dialog shows your current deployment with its URL and status
3. Select a new **build** from the build selector
4. Optionally change the **start level**
5. Click **Update**

## Listing in the gallery

The **List in the gallery** switch controls whether your game appears in the public gallery on `play.mage.studio`. It is **off by default**, so a new deployment is only reachable by people who have its link.

When you turn it on:

- The game's **name and link** appear in the gallery. Nothing else from your project is listed.
- The project name is the name shown, and the switch displays it as "Shown as" followed by your project name.
- Search engines can find the game.

Games that are **Offline** are never listed. While a deployment is offline the switch is disabled and shows "An offline game isn't listed."

### Unlisting a game

Open **Publish**, switch **List in the gallery** off and click **Update**. The game is removed from the gallery.

An unlisted game stays playable by anyone who has its link, and it asks search engines not to index it. Search engines may take some time to drop a page they already indexed.

## Deployment Status

Each deployment has a status indicator:

| Status | Description |
|--------|-------------|
| **Online** | The deployment is live and accessible at its URL |
| **Offline** | The deployment exists but is not publicly accessible, and it is not listed in the gallery |

You can toggle the status to take a deployment offline without deleting it.

## Deployment URL

The deployment URL is displayed in the **Publish your game** dialog with a copy button for convenience. The dialog also shows a "Live at" link next to the URL that links to the deployed game.

## How Deployments Work

Deployments are served by the **mage-studio-runner** service, which handles subdomain routing. When a player visits your deployment URL:

1. The runner identifies the deployment by subdomain
2. It serves the build files (HTML, JavaScript, assets) from storage
3. The Mage Engine initializes in the player's browser and loads the start level
4. The game is ready to play

::: tip
You can deploy different builds to the same deployment URL to iterate quickly. Players always see the latest deployed build.
:::
