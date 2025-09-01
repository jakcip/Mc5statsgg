# 🌐 Netlify Deployment - Environment Variables Setup

## Required Environment Variables for Netlify

In your Netlify dashboard, go to **Site Settings > Environment Variables** and add these:

### Essential Variables (Required)
```
NODE_ENV=production
SESSION_SECRET=your_32_character_random_string
```

### Discord Integration (Required for verification)
```
DISCORD_BOT_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_app_client_id
DISCORD_CLIENT_SECRET=your_discord_app_client_secret
DISCORD_WEBHOOK_URL=https://your-discord-bot.railway.app/webhook/verify
```

### MC5 API (Optional - uses mock data if not provided)
```
MC5_API_KEY=your_mc5_api_key
MC5_API_BASE_URL=https://eur-janus.gameloft.com
ENABLE_MOCK_DATA=false
```

### Rate Limiting (Optional - has defaults)
```
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=3600000
```

## How to Get Discord Secrets

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create new application or select existing one
3. Go to "Bot" section:
   - Create bot and copy **Bot Token**
4. Go to "OAuth2" section:
   - Copy **Client ID** and **Client Secret**

## How to Generate Session Secret

Run this command to generate a secure random string:
```bash
openssl rand -base64 32
```

Or use an online generator for a 32+ character random string.

## Security Notes

- ✅ **Never commit .env files** to GitHub
- ✅ **All secrets stay in Netlify dashboard** 
- ✅ **Frontend cannot access backend environment variables**
- ✅ **API keys are completely hidden** from users
- ✅ **Rate limiting prevents abuse**

## Testing Deployment

After setting environment variables:
1. **Redeploy your site** in Netlify
2. **Check the function logs** for any errors
3. **Test API endpoints**: `https://your-site.netlify.app/api/health`
4. **Test Discord verification flow**

Your secrets are now properly secured and hidden from users!