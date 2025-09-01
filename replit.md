# MC5 Player Intel - Gaming Analytics Platform

## Overview

MC5 Player Intel is a comprehensive gaming analytics platform for Modern Combat 5 (MC5) players that combines a web-based dashboard with Discord bot integration. The system provides player statistics, verification services, and administrative tools through a dual-architecture approach: a secure web API backend with HTML/JavaScript frontend, and a separate Discord bot for user verification and community management.

The platform is designed to handle MC5 game data through external APIs while maintaining user verification and access control through Discord integration. The system supports both live MC5 API data and mock data for development/testing purposes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend uses a single-page application (SPA) approach built with vanilla HTML, CSS, and JavaScript. It features:
- **Bootstrap 5.2.3** for responsive UI components and styling
- **Font Awesome 6.4.0** for iconography and visual elements
- **Progressive Web App (PWA) capabilities** with mobile-first responsive design
- **Professional dark theme** with gradient backgrounds and glassmorphism effects
- **Client-side verification system** that integrates with the Discord bot for user authentication

### Backend Architecture
The backend follows a Node.js Express.js architecture with:
- **RESTful API design** serving JSON responses for frontend consumption
- **CORS-enabled cross-origin requests** for flexible deployment options
- **Built-in rate limiting** (100 requests per hour per IP) to prevent abuse
- **Static file serving** for the frontend assets
- **Environment-based configuration** supporting both development and production modes
- **Health check endpoints** for deployment monitoring

### Data Storage Solutions
The system uses SQLite as the primary database with three main tables:
- **verified_users** - Stores Discord user verification data with access tracking
- **pending_verifications** - Manages temporary verification codes and processes
- **admin_users** - Maintains administrative user privileges and access levels

The database schema supports user verification workflows, access control, and administrative functions while maintaining data integrity through unique constraints and foreign key relationships.

### Authentication and Authorization
The platform implements a Discord-based verification system:
- **Discord OAuth integration** for user identity verification
- **Two-tier access control** with regular users and administrators
- **Session-based authentication** with secure session secrets
- **IP-based rate limiting** for additional security
- **Verification code system** for linking Discord accounts to platform access

### Deployment Architecture
The system is designed for split deployment:
- **Frontend + API Backend**: Optimized for Netlify deployment with automatic HTTPS and CDN
- **Discord Bot**: Separate deployment on Railway/Heroku for persistent WebSocket connections
- **Environment separation** allowing independent scaling and maintenance

## External Dependencies

### Third-Party Services
- **Discord API** - Core integration for user verification and bot functionality
- **MC5 Game API** - External gaming data source (eur-janus.gameloft.com)
- **Bootstrap CDN** - UI framework delivery
- **Font Awesome CDN** - Icon library delivery

### Deployment Platforms
- **Netlify** - Primary hosting for frontend and API backend
- **Railway/Heroku** - Discord bot hosting with persistent connections
- **GitHub** - Source code repository and CI/CD integration

### NPM Dependencies
- **express** - Web application framework
- **discord.js** - Discord API wrapper with Gateway intents
- **sqlite3** - Database engine for user data persistence
- **cors** - Cross-origin resource sharing middleware
- **dotenv** - Environment variable management

### API Integrations
- **MC5 Janus API** - Game statistics and player data retrieval
- **Discord Gateway API** - Real-time bot communication
- **Discord REST API** - User verification and guild management

The system includes fallback mechanisms with mock data support when external APIs are unavailable, ensuring platform stability and development flexibility.