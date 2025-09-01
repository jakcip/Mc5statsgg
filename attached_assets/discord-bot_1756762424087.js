// MC5 Player Intel Discord Bot
// Host this separately on Railway, Heroku, or similar (NOT Netlify)

const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();

// Initialize Discord client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// Initialize database
const db = new sqlite3.Database('./mc5_users.db');

// Initialize database tables
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS verified_users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        discord_username TEXT UNIQUE NOT NULL,
        discord_id TEXT UNIQUE NOT NULL,
        verification_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        is_active BOOLEAN DEFAULT 1,
        last_ip TEXT,
        access_count INTEGER DEFAULT 0
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS pending_verifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        discord_username TEXT,
        discord_id TEXT,
        verification_code TEXT UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        verified BOOLEAN DEFAULT 0
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS admin_users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        discord_username TEXT UNIQUE NOT NULL,
        discord_id TEXT UNIQUE NOT NULL,
        admin_level INTEGER DEFAULT 1,
        added_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);
    
    // Add default admin
    db.run(`INSERT OR IGNORE INTO admin_users (discord_username, discord_id, admin_level)
            VALUES (?, ?, ?)`, ['1.hc', '0', 3]);
});

// Store verification codes temporarily
const pendingVerifications = new Map();

// Bot ready event
client.once('ready', () => {
    console.log(`🤖 Discord bot ${client.user.tag} is ready!`);
    console.log(`📊 Connected to ${client.guilds.cache.size} servers`);
    
    // Set bot activity
    client.user.setActivity('MC5 Player Intel', { type: 'WATCHING' });
});

// Message handling
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    // Handle verify command
    if (message.content.startsWith('!verify')) {
        await handleVerifyCommand(message);
        return;
    }
    
    // Handle admin commands
    if (message.content.startsWith('!admin')) {
        await handleAdminCommand(message);
        return;
    }
    
    // Handle help command
    if (message.content === '!help' || message.content === '!commands') {
        await sendHelpMessage(message);
        return;
    }
    
    // Handle stats command
    if (message.content.startsWith('!stats')) {
        await handleStatsCommand(message);
        return;
    }
});

// Verify command handler
async function handleVerifyCommand(message) {
    const args = message.content.split(' ');
    
    if (args.length !== 2) {
        const embed = new EmbedBuilder()
            .setColor('#ff3b30')
            .setTitle('❌ Invalid Command')
            .setDescription('Usage: `!verify YOUR_CODE`\n\nGet your code from the MC5 Player Intel website.')
            .setTimestamp();
        
        message.reply({ embeds: [embed] });
        return;
    }
    
    const verificationCode = args[1].toUpperCase();
    const userId = message.author.id;
    const username = message.author.username;
    
    // Check if user is already verified
    db.get(`SELECT * FROM verified_users WHERE discord_id = ?`, [userId], async (err, row) => {
        if (err) {
            console.error('Database error:', err);
            message.reply('❌ Database error occurred. Please try again.');
            return;
        }
        
        if (row) {
            const embed = new EmbedBuilder()
                .setColor('#ffcc00')
                .setTitle('⚠️ Already Verified')
                .setDescription('You are already verified for MC5 Player Intel!')
                .addFields(
                    { name: 'Verified Since', value: row.verification_date, inline: true },
                    { name: 'Access Count', value: row.access_count.toString(), inline: true }
                )
                .setTimestamp();
            
            message.reply({ embeds: [embed] });
            return;
        }
        
        // Verify the code (check pending verifications)
        const isValidCode = await checkVerificationCode(verificationCode, username);
        
        if (isValidCode) {
            // Add user to verified database
            db.run(`INSERT INTO verified_users (discord_username, discord_id) VALUES (?, ?)`,
                [username, userId], function(err) {
                    if (err) {
                        console.error('Database error:', err);
                        message.reply('❌ Failed to verify. Please try again.');
                        return;
                    }
                    
                    const embed = new EmbedBuilder()
                        .setColor('#4facfe')
                        .setTitle('✅ Successfully Verified!')
                        .setDescription(`Welcome to MC5 Player Intel, ${username}!`)
                        .addFields(
                            { name: 'Access Granted', value: 'You can now use the website', inline: true },
                            { name: 'User ID', value: userId, inline: true }
                        )
                        .setThumbnail(message.author.displayAvatarURL())
                        .setTimestamp();
                    
                    message.reply({ embeds: [embed] });
                    
                    // Log to admin channel (if exists)
                    logVerification(username, userId);
                    
                    // Remove from pending
                    pendingVerifications.delete(verificationCode);
                });
        } else {
            const embed = new EmbedBuilder()
                .setColor('#ff3b30')
                .setTitle('❌ Invalid Verification Code')
                .setDescription('The code you entered is invalid or expired.')
                .addFields(
                    { name: 'Solution', value: 'Get a new code from the MC5 Player Intel website', inline: false }
                )
                .setTimestamp();
            
            message.reply({ embeds: [embed] });
        }
    });
}

// Check verification code
async function checkVerificationCode(code, username) {
    // Check if code exists in our temporary store
    if (pendingVerifications.has(code)) {
        const verification = pendingVerifications.get(code);
        return verification.username === username;
    }
    
    // Also check database for pending verifications
    return new Promise((resolve) => {
        db.get(`SELECT * FROM pending_verifications WHERE verification_code = ? AND discord_username = ? AND verified = 0`,
            [code, username], (err, row) => {
                if (err || !row) {
                    resolve(false);
                } else {
                    // Mark as verified in database
                    db.run(`UPDATE pending_verifications SET verified = 1 WHERE id = ?`, [row.id]);
                    resolve(true);
                }
            });
    });
}

// Admin command handler
async function handleAdminCommand(message) {
    const userId = message.author.id;
    
    // Check if user is admin
    db.get(`SELECT * FROM admin_users WHERE discord_id = ?`, [userId], (err, row) => {
        if (err || !row) {
            message.reply('❌ You do not have permission to use admin commands.');
            return;
        }
        
        const args = message.content.split(' ');
        const subcommand = args[1];
        
        switch (subcommand) {
            case 'stats':
                showAdminStats(message);
                break;
            case 'ban':
                handleBanCommand(message, args);
                break;
            case 'unban':
                handleUnbanCommand(message, args);
                break;
            case 'users':
                showVerifiedUsers(message);
                break;
            default:
                message.reply('❌ Invalid admin command. Use: `!admin stats`, `!admin users`, `!admin ban @user`, `!admin unban @user`');
        }
    });
}

// Show admin stats
function showAdminStats(message) {
    db.get(`SELECT COUNT(*) as total FROM verified_users WHERE is_active = 1`, (err, row) => {
        if (err) {
            message.reply('❌ Database error occurred.');
            return;
        }
        
        const embed = new EmbedBuilder()
            .setColor('#667eea')
            .setTitle('📊 MC5 Player Intel Statistics')
            .addFields(
                { name: 'Total Verified Users', value: row.total.toString(), inline: true },
                { name: 'Bot Uptime', value: formatUptime(process.uptime()), inline: true },
                { name: 'Server Count', value: client.guilds.cache.size.toString(), inline: true }
            )
            .setTimestamp();
        
        message.reply({ embeds: [embed] });
    });
}

// Help message
async function sendHelpMessage(message) {
    const embed = new EmbedBuilder()
        .setColor('#4facfe')
        .setTitle('🎮 MC5 Player Intel Bot Commands')
        .setDescription('Professional Gaming Analytics Platform')
        .addFields(
            { name: '!verify CODE', value: 'Verify your account with code from website', inline: false },
            { name: '!stats', value: 'Show your verification status', inline: false },
            { name: '!help', value: 'Show this help message', inline: false }
        )
        .addFields(
            { name: '🔗 Website', value: '[MC5 Player Intel](https://your-site-url.netlify.app)', inline: false },
            { name: '💡 Need Help?', value: 'Join our support channel for assistance', inline: false }
        )
        .setThumbnail(client.user.displayAvatarURL())
        .setTimestamp();
    
    message.reply({ embeds: [embed] });
}

// Stats command
async function handleStatsCommand(message) {
    const userId = message.author.id;
    
    db.get(`SELECT * FROM verified_users WHERE discord_id = ?`, [userId], (err, row) => {
        if (err) {
            message.reply('❌ Database error occurred.');
            return;
        }
        
        if (!row) {
            const embed = new EmbedBuilder()
                .setColor('#ffcc00')
                .setTitle('⚠️ Not Verified')
                .setDescription('You are not verified yet.')
                .addFields(
                    { name: 'Get Started', value: 'Visit the MC5 Player Intel website to get your verification code', inline: false }
                )
                .setTimestamp();
            
            message.reply({ embeds: [embed] });
            return;
        }
        
        const embed = new EmbedBuilder()
            .setColor('#4facfe')
            .setTitle('✅ Verification Status')
            .setDescription(`You are verified for MC5 Player Intel!`)
            .addFields(
                { name: 'Username', value: row.discord_username, inline: true },
                { name: 'Verified Since', value: row.verification_date, inline: true },
                { name: 'Total Access', value: row.access_count.toString(), inline: true }
            )
            .setThumbnail(message.author.displayAvatarURL())
            .setTimestamp();
        
        message.reply({ embeds: [embed] });
    });
}

// Utility functions
function formatUptime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
}

function logVerification(username, userId) {
    console.log(`✅ New verification: ${username} (${userId}) at ${new Date().toISOString()}`);
}

// Express server for webhooks
const app = express();
app.use(express.json());

// Webhook endpoint for website verification requests
app.post('/webhook/verify', (req, res) => {
    const { username, code } = req.body;
    
    if (!username || !code) {
        return res.status(400).json({ error: 'Username and code required' });
    }
    
    // Store pending verification
    pendingVerifications.set(code.toUpperCase(), {
        username: username,
        timestamp: Date.now()
    });
    
    // Also store in database
    db.run(`INSERT INTO pending_verifications (discord_username, verification_code) VALUES (?, ?)`,
        [username, code.toUpperCase()], (err) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            res.json({ success: true, message: 'Verification code stored' });
        });
});

// Webhook endpoint to check verification status
app.get('/webhook/check/:code', (req, res) => {
    const code = req.params.code.toUpperCase();
    
    db.get(`SELECT * FROM pending_verifications WHERE verification_code = ?`, [code], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!row) {
            return res.status(404).json({ verified: false, message: 'Code not found' });
        }
        
        res.json({ 
            verified: row.verified === 1, 
            username: row.discord_username,
            created_at: row.created_at
        });
    });
});

// Clean up expired codes every hour
setInterval(() => {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    
    // Clean memory store
    for (const [code, verification] of pendingVerifications.entries()) {
        if (verification.timestamp < oneHourAgo) {
            pendingVerifications.delete(code);
        }
    }
    
    // Clean database
    db.run(`DELETE FROM pending_verifications WHERE created_at < datetime('now', '-1 hour') AND verified = 0`);
}, 60 * 60 * 1000);

// Start Express server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Webhook server running on port ${PORT}`);
});

// Login to Discord
client.login(process.env.DISCORD_BOT_TOKEN);

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Discord bot...');
    db.close();
    client.destroy();
    process.exit(0);
});

module.exports = { client, db };