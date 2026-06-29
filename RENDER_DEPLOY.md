# NBNS Bot — Render.com Deployment Guide

## Overview

This bot is deployed as a **Background Worker** on Render.com (NOT a web service).
Discord bots don't serve HTTP — they maintain a persistent WebSocket connection to Discord's gateway.

---

## Prerequisites

Before deploying, you MUST have:

1. ✅ A **Discord Application** created at [discord.com/developers](https://discord.com/developers/applications)
2. ✅ **Server Members Intent** enabled (Developer Portal → Bot → Privileged Gateway Intents)
3. ✅ Your **Bot Token** copied
4. ✅ Your **Discord User ID** (Right-click profile → Copy User ID)
5. ✅ The bot **invited to your servers** (see SETUP.md Step 7)

---

## Deployment Steps

### Step 1: Push to GitHub

The bot code needs to be in a GitHub repository for Render to pull from.

```bash
# Navigate to the bot folder
cd C:\Users\ogasm\Desktop\nbns-bot

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial NBNS bot - ready for Render deployment"

# Create a repo on GitHub (go to github.com/new)
# Then connect and push:
git remote add origin https://github.com/YOUR_USERNAME/nbns-bot.git
git branch -M main
git push -u origin main
```

> ⚠️ Make sure `.env` is in `.gitignore` — NEVER push your bot token to GitHub.

---

### Step 2: Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with your **GitHub account** (easiest — auto-connects your repos)

---

### Step 3: Deploy on Render

#### Option A: Blueprint (Recommended — One Click)

1. In Render Dashboard, click **"New +"** → **"Blueprint"**
2. Connect your GitHub repo (`nbns-bot`)
3. Render reads `render.yaml` and auto-configures everything
4. You'll be prompted to fill in environment variables:
   - `DISCORD_TOKEN` → paste your bot token
   - `OWNER_ID` → paste your Discord user ID
5. Click **"Apply"**
6. Done — Render builds and starts the bot

#### Option B: Manual Setup

If Blueprint doesn't work:

1. Click **"New +"** → **"Background Worker"**
2. Connect your GitHub repo
3. Configure:
   - **Name**: `nbns-bot`
   - **Region**: Oregon (or nearest)
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node src/index.js`
   - **Plan**: Free
4. Click **"Advanced"** → **"Add Environment Variable"**:
   - `DISCORD_TOKEN` = your bot token
   - `OWNER_ID` = your Discord user ID
   - `LOG_CHANNEL_NAME` = `nbns-log`
   - `NODE_ENV` = `production`
5. Click **"Create Background Worker"**

---

### Step 4: Verify Deployment

1. In Render Dashboard, click on your `nbns-bot` service
2. Go to the **"Logs"** tab
3. You should see:

```
[NBNS] Starting bot...
  ✓ Loaded command: /status
  ✓ Loaded command: /setchannel
  ✓ Loaded command: /lookup
╔══════════════════════════════════════════════╗
║          NBNS Bot — Online & Ready           ║
╠══════════════════════════════════════════════╣
║  Bot Tag:    YourBot#1234                    ║
║  Servers:    2                               ║
║  Owner ID:   123456789012345678              ║
╠══════════════════════════════════════════════╣
║  Monitoring servers for new members...       ║
╚══════════════════════════════════════════════╝
```

4. Have someone join one of your servers to test

---

## Important Notes

### Render Free Tier Limitations

| Limit | Details |
|-------|---------|
| **750 free hours/month** | Enough for 1 worker running 24/7 (720 hrs in a month) |
| **Spins down after inactivity** | Background Workers do NOT spin down (only Web Services do) ✅ |
| **Auto-deploy** | Every push to `main` triggers a new deploy |

### Why Background Worker (Not Web Service)?

- A **Web Service** expects HTTP requests and will spin down if none arrive
- A **Background Worker** runs continuously — perfect for a Discord bot's WebSocket connection
- The `render.yaml` already configures this correctly as `type: worker`

---

## Updating the Bot

After making changes locally:

```bash
git add .
git commit -m "Description of changes"
git push origin main
```

Render auto-deploys on push. The bot restarts with the new code within ~60 seconds.

---

## Troubleshooting

### Bot shows "Deploying" but never goes live
- Check **Logs** tab for errors
- Most common: `DISCORD_TOKEN` not set or invalid

### "Cannot find module" error
- The `build command` must be `npm install`
- Check that `package.json` is in the repo root

### Bot goes offline randomly
- Check Render's **Events** tab for crash logs
- Free tier has occasional restarts — the bot auto-reconnects

### Slash commands don't appear
- Global commands take up to 1 hour to propagate
- Check logs for "Slash commands registered successfully"

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_TOKEN` | ✅ Yes | Bot token from Discord Developer Portal |
| `OWNER_ID` | ✅ Yes | Your Discord user ID (receives DM notifications) |
| `LOG_CHANNEL_NAME` | No | Default: `nbns-log`. Name of the auto-created log channel |
| `NODE_ENV` | No | Set to `production` on Render |
