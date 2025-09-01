# 🚀 MC5 Player Intel - Quick Deployment Guide

## What You're Deploying

Your MC5 Player Intel platform has **two parts**:

1. **Main Website** (Frontend + API) → Deploy to **Netlify** 
2. **Discord Bot** → Deploy to **Railway** or **Heroku**

## Step 1: Prepare Your Secrets

1. **Copy the environment template:**
   ```bash
   cp .env.example .env
   ```

2. **Fill in your actual values** in `.env`:
   - `DISCORD_BOT_TOKEN` - Get from Discord Developer Portal
   - `SESSION_SECRET` - Generate a random 32-character string
   - `MC5_API_KEY` - Optional, leave empty to use mock data
   - `DISCORD_WEBHOOK_URL` - URL of your Discord bot (step 4)

## Step 2: Deploy Discord Bot to Railway

1. Go to [Railway.app](https://railway.app) and connect your GitHub repo
2. Create new project from your repo  
3. Set environment variables:
   - `DISCORD_BOT_TOKEN`
   - `NODE_ENV=production`
4. Deploy with start command: `node discord-bot.js`
5. Copy your Railway URL (e.g., `https://your-bot.railway.app`)

## Step 3: Deploy Main Website to Netlify

1. Go to [Netlify.com](https://netlify.com) and connect your GitHub repo
2. Build settings:
   - Build command: `npm install`  
   - Publish directory: `public`
3. Add environment variables in Netlify dashboard:
   - `DISCORD_BOT_TOKEN`
   - `SESSION_SECRET` 
   - `MC5_API_KEY` (optional)
   - `DISCORD_WEBHOOK_URL` (your Railway bot URL + `/webhook/verify`)
4. Deploy!

## Step 4: Update Discord Webhook URL

After both deployments:
1. Update `DISCORD_WEBHOOK_URL` in both Netlify and Railway
2. It should be: `https://your-discord-bot.railway.app/webhook/verify`

## Step 5: Test Everything

1. Visit your Netlify site
2. Try Discord verification 
3. Check player search and leaderboard
4. Test Discord bot commands: `!help`, `!verify CODE`

## 🔒 Security Notes

- ✅ All secrets are in environment variables (not in code)
- ✅ API keys never exposed to browser
- ✅ Rate limiting prevents abuse
- ✅ CORS and security headers configured

Your API keys and Discord bot token are completely hidden from users and secure!