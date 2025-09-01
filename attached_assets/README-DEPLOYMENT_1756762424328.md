# 🚀 MC5 Player Intel - Deployment Guide

## Overview
Complete deployment guide for the MC5 Player Intel website with Discord integration. This application consists of two parts:

1. **Main Website** - HTML/JS frontend with secure server-side API (Netlify/Railway)
2. **Discord Bot** - Separate Node.js bot for user verification (Railway/Heroku)

## 🔧 Prerequisites

- Node.js 16+ installed
- Discord application with bot token
- MC5 API access (if available)
- Git repository

## 📋 Environment Setup

1. Copy `.env.example` to `.env`
2. Fill in your actual values:

```bash
# Essential variables
DISCORD_BOT_TOKEN=your_bot_token
MC5_API_KEY=your_api_key
SESSION_SECRET=random_32_character_string
```

## 🌐 Deployment Options

### Option 1: Netlify (Recommended for Main Website)

**Advantages:**
- ✅ Free hosting with custom domain
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Easy Git integration
- ❌ Cannot host Discord bot (no persistent connections)

**Steps:**
1. Connect your GitHub repo to Netlify
2. Set build command: `npm install`
3. Set publish directory: `.`
4. Add environment variables in Netlify dashboard
5. Deploy!

**Custom Domain:**
1. Add your domain in Netlify settings
2. Update DNS records as instructed
3. SSL certificates are automatically generated

### Option 2: Railway (Full Stack)

**Advantages:**
- ✅ Can host both website AND Discord bot
- ✅ Persistent connections for Discord bot
- ✅ Automatic deployments
- ✅ Built-in PostgreSQL database

**Steps:**
1. Connect GitHub repo to Railway
2. Deploy main app with `node server.js`
3. Deploy Discord bot separately with `node discord-bot.js`
4. Set environment variables in Railway dashboard
5. Connect custom domain

### Option 3: Heroku Alternative

**For Discord Bot Only:**
```bash
# Create separate Heroku app for Discord bot
heroku create mc5-discord-bot
git subtree push --prefix=discord-bot heroku main
heroku config:set DISCORD_BOT_TOKEN=your_token
```

## 🤖 Discord Bot Setup

### 1. Create Discord Application
1. Go to https://discord.com/developers/applications
2. Create new application
3. Go to "Bot" section
4. Create bot and copy token
5. Enable necessary intents:
   - Message Content Intent
   - Server Members Intent

### 2. Discord Bot Deployment
The Discord bot MUST be hosted separately from Netlify:

```bash
# Deploy to Railway
railway login
railway new -n mc5-discord-bot
railway add
railway up

# Or deploy to Heroku
heroku create mc5-discord-bot
git subtree push --prefix=discord-bot heroku main
```

### 3. Discord Bot Environment Variables
```bash
DISCORD_BOT_TOKEN=your_bot_token_here
DATABASE_URL=postgresql://...
PORT=3001
```

### 4. Invite Bot to Server
Generate invite link with permissions:
- Read Messages
- Send Messages
- Manage Messages
- Add Reactions
- View Channel History

## 🔐 Security Configuration

### Server-Side Security Features
- ✅ Rate limiting (100 requests/hour per IP)
- ✅ CORS protection
- ✅ XSS protection headers
- ✅ Content Security Policy
- ✅ No API endpoints exposed to browser
- ✅ Secure session management

### Discord Integration Security
- ✅ User verification with persistent sessions
- ✅ IP-based session tracking
- ✅ Automatic session expiration
- ✅ Secure webhook endpoints

## 🔧 Configuration Files

### netlify.toml
```toml
[build]
  command = "npm install"
  publish = "."

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/server/:splat"
  status = 200
```

### railway.json
```json
{
  "deploy": {
    "startCommand": "node server.js",
    "healthcheckPath": "/api/health"
  }
}
```

## 🚀 Quick Deploy Commands

### Netlify Deployment
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy to Netlify
netlify deploy --prod --dir=.
```

### Railway Deployment
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy main app
railway login
railway new -n mc5-player-intel
railway up

# Deploy Discord bot separately
railway new -n mc5-discord-bot
railway up discord-bot.js
```

## 📊 Monitoring & Health Checks

### Health Check Endpoints
- Main app: `https://your-site.com/api/health`
- Discord bot: `https://discord-bot.railway.app/webhook/health`

### Monitoring Features
- Request rate limiting logs
- Error tracking and logging
- Uptime monitoring
- Performance metrics

## 🔧 Troubleshooting

### Common Issues

1. **Discord bot not responding**
   - Check bot token is correct
   - Verify bot has proper permissions
   - Ensure bot is hosted on platform supporting persistent connections

2. **API calls failing**
   - Check environment variables are set
   - Verify API endpoints are accessible
   - Check rate limiting configuration

3. **Verification not working**
   - Ensure Discord webhook URL is correct
   - Check network connectivity between services
   - Verify database connections

### Debug Mode
Set `DEBUG_LEVEL=debug` in environment variables for detailed logging.

## 📈 Performance Optimization

### Frontend Optimizations
- Bootstrap 5.2.3 via CDN
- Font Awesome 6.4.0 via CDN
- Efficient caching with service workers
- Compressed assets

### Backend Optimizations
- Request rate limiting
- Response compression
- Database query optimization
- Connection pooling

## 💰 Cost Analysis

### Free Tier Limits
- **Netlify**: 100GB bandwidth, 300 build minutes
- **Railway**: $5/month after trial, includes database
- **Heroku**: 550 dyno hours (with credit card)

### Recommended Architecture
- **Main Website**: Netlify (free)
- **Discord Bot**: Railway (paid, ~$5/month)
- **Total Cost**: ~$5/month for full functionality

## 📞 Support

### Getting Help
1. Check deployment logs
2. Test health endpoints
3. Verify environment variables
4. Check Discord bot permissions

### Contact
- Create GitHub issue for bugs
- Discord server for community support
- Documentation updates welcome

---

**⚠️ Important Notes:**
- Never commit `.env` file to version control
- Keep Discord bot token secret
- Use HTTPS in production
- Regular security updates recommended