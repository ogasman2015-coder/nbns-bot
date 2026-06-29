# NBNS Bot — Setup Guide

Complete guide to get your NBNS (New Member Notification System) Discord bot running.

---

## Step 1: Create a Discord Application

1. Go to **[Discord Developer Portal](https://discord.com/developers/applications)**
2. Click **"New Application"** (top-right)
3. Name it `NBNS Bot` (or whatever you prefer)
4. Click **Create**

---

## Step 2: Enable Privileged Intents

This is **CRITICAL** — without this, the bot CANNOT detect new members.

1. In the Developer Portal, go to your application
2. Click **"Bot"** in the left sidebar
3. Scroll down to **"Privileged Gateway Intents"**
4. Enable these intents:
   - ✅ **PRESENCE INTENT**
   - ✅ **SERVER MEMBERS INTENT** ← **REQUIRED**
   - ✅ **MESSAGE CONTENT INTENT**
5. Click **Save Changes**

> ⚠️ If your bot is in 100+ servers, you'll need to request verification from Discord.

---

## Step 3: Get Your Bot Token

1. In the **"Bot"** section, click **"Reset Token"**
2. Copy the token — **keep this SECRET**, anyone with it can control your bot
3. You'll paste this into your `.env` file in Step 5

---

## Step 4: Get Your Discord User ID

1. Open Discord
2. Go to **User Settings → Advanced → Enable Developer Mode**
3. Right-click on **your own profile** (in any chat or member list)
4. Click **"Copy User ID"**
5. Save this ID — you'll need it for the `.env` file

---

## Step 5: Configure the Bot

1. Open a terminal in the `nbns-bot` folder
2. Copy the environment template:

   ```bash
   # Windows (Command Prompt)
   copy .env.example .env

   # Windows (PowerShell)
   Copy-Item .env.example .env
   ```

3. Open `.env` in a text editor and fill in your values:

   ```env
   DISCORD_TOKEN=your_actual_bot_token_here
   OWNER_ID=your_discord_user_id_here
   LOG_CHANNEL_NAME=nbns-log
   ```

---

## Step 6: Install Dependencies

```bash
npm install
```

---

## Step 7: Invite the Bot to Your Servers

1. Go back to the **[Developer Portal](https://discord.com/developers/applications)**
2. Click **"OAuth2"** in the left sidebar
3. Click **"URL Generator"**
4. Under **Scopes**, select:
   - ✅ `bot`
   - ✅ `applications.commands`
5. Under **Bot Permissions**, select:
   - ✅ `Send Messages`
   - ✅ `Embed Links`
   - ✅ `Read Message History`
   - ✅ `Manage Channels` (to auto-create the log channel)
   - ✅ `View Channels`
6. Copy the generated URL at the bottom
7. Open it in your browser and **select each server** you want to add the bot to
8. Click **Authorize**

> 💡 **Tip:** The generated invite URL will look something like:
> `https://discord.com/api/oauth2/authorize?client_id=YOUR_APP_ID&permissions=19456&scope=bot%20applications.commands`

---

## Step 8: Start the Bot

```bash
npm start
```

You should see:

```
╔══════════════════════════════════════════════╗
║          NBNS Bot — Online & Ready           ║
╠══════════════════════════════════════════════╣
║  Bot Tag:    NBNSBot#1234                    ║
║  Servers:    3                               ║
║  Owner ID:   123456789012345678              ║
╠══════════════════════════════════════════════╣
║  Monitoring servers for new members...       ║
╚══════════════════════════════════════════════╝

  ✓ My Gaming Server (42 members)
  ✓ Business Network (128 members)
  ✓ Test Server (3 members)
```

---

## Available Commands

| Command | Description |
|---------|-------------|
| `/status` | Shows bot stats — servers monitored, total members, uptime |
| `/setchannel #channel` | Set a custom log channel for the current server |
| `/lookup @user` | Look up any user's full profile details |

---

## How It Works

1. **Someone joins a server** where the bot is active
2. The bot immediately fetches their **full profile** (avatar, banner, badges, account age, etc.)
3. A **color-coded notification card** is sent:
   - 🔴 **Red** = account < 7 days old (suspicious)
   - 🟠 **Orange** = 7-30 days old
   - 🟡 **Yellow** = 30-90 days old
   - 🟢 **Green** = 90-365 days old
   - 🔵 **Blue** = 1+ year old (trusted)
4. The card is sent via **DM to you** AND posted in the server's `#nbns-log` channel
5. The card includes a direct **profile link** so you can reach out to them instantly

---

## Troubleshooting

### Bot doesn't detect new members
- ✅ Make sure **Server Members Intent** is enabled in the Developer Portal
- ✅ Restart the bot after enabling intents

### Bot can't send DMs
- ✅ Make sure your Discord privacy settings allow DMs from server members
- ✅ Verify your `OWNER_ID` is correct in `.env`

### Slash commands don't appear
- Global commands take up to **1 hour** to appear everywhere
- Try restarting Discord (Ctrl+R)

### "Missing ManageChannels permission"
- Re-invite the bot with the correct permissions (Step 7)
- Or manually create a `#nbns-log` channel and give the bot access

---

## Running 24/7

To keep the bot running even when you close the terminal:

### Option A: PM2 (Recommended for local/VPS)
```bash
npm install -g pm2
pm2 start src/index.js --name nbns-bot
pm2 save
pm2 startup
```

### Option B: Deploy to Railway / Render
1. Push the project to GitHub
2. Connect the repo to [Railway](https://railway.app) or [Render](https://render.com)
3. Add your `.env` variables in the dashboard
4. Deploy — it runs 24/7 for free (within limits)
