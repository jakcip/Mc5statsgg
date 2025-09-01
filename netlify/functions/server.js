const express = require('express');
const cors = require('cors');
const serverless = require('serverless-http');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting for serverless
const requestCounts = new Map();
const RATE_LIMIT = parseInt(process.env.RATE_LIMIT_REQUESTS) || 100;
const RATE_WINDOW = parseInt(process.env.RATE_LIMIT_WINDOW) || 3600000;

function rateLimit(req, res, next) {
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const now = Date.now();
    
    if (!requestCounts.has(ip)) {
        requestCounts.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
        return next();
    }
    
    const userRequests = requestCounts.get(ip);
    
    if (now > userRequests.resetTime) {
        userRequests.count = 1;
        userRequests.resetTime = now + RATE_WINDOW;
        return next();
    }
    
    if (userRequests.count >= RATE_LIMIT) {
        return res.status(429).json({ error: 'Rate limit exceeded' });
    }
    
    userRequests.count++;
    next();
}

// Apply rate limiting
app.use(rateLimit);

// MC5 player search endpoint
app.post('/search', async (req, res) => {
    try {
        const { dogtag, platform } = req.body;
        
        if (!dogtag || !platform) {
            return res.status(400).json({ error: 'Dogtag and platform required' });
        }
        
        // Try real MC5 API first (if available)
        if (process.env.MC5_API_KEY && process.env.ENABLE_MOCK_DATA !== 'true') {
            try {
                const mc5Response = await fetch(`${process.env.MC5_API_BASE_URL}/api/player/${dogtag}`, {
                    headers: {
                        'Authorization': `Bearer ${process.env.MC5_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (mc5Response.ok) {
                    const realData = await mc5Response.json();
                    return res.json(realData);
                }
            } catch (apiError) {
                console.log('MC5 API not available, using mock data');
            }
        }
        
        // Enhanced mock MC5 player data
        const mockData = {
            creation_date: "2023-03-16 16:24:44",
            dogtag: dogtag,
            last_played: new Date().toISOString().slice(0, 19).replace('T', ' '),
            platform: platform,
            profile: {
                _game_save: {
                    alias: "Player_" + dogtag,
                    level: Math.floor(Math.random() * 50) + 20,
                    kills: Math.floor(Math.random() * 15000) + 5000,
                    deaths: Math.floor(Math.random() * 8000) + 2000,
                    inventory: {
                        weapons: {
                            "AR11": { kills: Math.floor(Math.random() * 2000) + 300, shots: Math.floor(Math.random() * 15000) + 5000 },
                            "AR71_GOLD": { kills: Math.floor(Math.random() * 1500) + 400, shots: Math.floor(Math.random() * 12000) + 6000 },
                            "SMG71": { kills: Math.floor(Math.random() * 3000) + 800, shots: Math.floor(Math.random() * 25000) + 15000 },
                            "SR31_LAVA": { kills: Math.floor(Math.random() * 1000) + 200, shots: Math.floor(Math.random() * 2000) + 800 },
                            "SG41_JADE": { kills: Math.floor(Math.random() * 800) + 150, shots: Math.floor(Math.random() * 1800) + 500 },
                            "LMG71": { kills: Math.floor(Math.random() * 1200) + 300, shots: Math.floor(Math.random() * 10000) + 4000 },
                            "SR41": { kills: Math.floor(Math.random() * 2500) + 600, shots: Math.floor(Math.random() * 3500) + 1000 }
                        }
                    }
                }
            }
        };
        
        res.json(mockData);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Leaderboard endpoint
app.get('/leaderboard', async (req, res) => {
    try {
        // Try real MC5 API first (if available)
        if (process.env.MC5_API_KEY && process.env.ENABLE_MOCK_DATA !== 'true') {
            try {
                const mc5Response = await fetch(`${process.env.MC5_API_BASE_URL}/api/leaderboard`, {
                    headers: {
                        'Authorization': `Bearer ${process.env.MC5_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (mc5Response.ok) {
                    const realData = await mc5Response.json();
                    return res.json(realData);
                }
            } catch (apiError) {
                console.log('MC5 API not available, using mock data');
            }
        }
        
        const mockLeaderboard = {
            players: Array.from({ length: 100 }, (_, i) => {
                const kills = Math.floor(Math.random() * 20000) + 5000;
                const deaths = Math.floor(Math.random() * 10000) + 1000;
                const kd = (kills / deaths).toFixed(2);
                
                return {
                    rank: i + 1,
                    dogtag: `player${String(i + 1).padStart(3, '0')}`,
                    alias: `Player_${i + 1}`,
                    level: Math.floor(Math.random() * 50) + 25,
                    kills: kills,
                    deaths: deaths,
                    kd_ratio: kd
                };
            }).sort((a, b) => parseFloat(b.kd_ratio) - parseFloat(a.kd_ratio))
        };
        
        res.json(mockLeaderboard);
    } catch (error) {
        console.error('Leaderboard error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Discord webhook endpoint (for Discord bot notifications)
app.post('/discord/notify', async (req, res) => {
    try {
        const { username, action } = req.body;
        
        if (!username || !action) {
            return res.status(400).json({ error: 'Username and action required' });
        }
        
        const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
        
        if (webhookUrl) {
            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, action, timestamp: new Date().toISOString() })
            });
            
            if (response.ok) {
                res.json({ success: true, message: 'Notification sent' });
            } else {
                res.status(500).json({ error: 'Failed to send notification' });
            }
        } else {
            // Development mode - simulate successful notification
            res.json({ success: true, message: 'Notification sent (dev mode)' });
        }
    } catch (error) {
        console.error('Discord notification error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Token generation endpoint
app.post('/generate-token', async (req, res) => {
    try {
        const token = generateSecureToken();
        
        res.json({ 
            token: token,
            expires_in: 3600,
            type: 'Bearer'
        });
    } catch (error) {
        console.error('Token generation error:', error);
        res.status(500).json({ error: 'Failed to generate token' });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Helper function
function generateSecureToken() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 32; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `mc5_${Date.now()}_${result}`;
}

// Export for Netlify Functions
module.exports.handler = serverless(app);