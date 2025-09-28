# Sportradar NFL API Setup Guide

## 🏈 NextPlay NFL Integration

This guide will help you set up the Sportradar NFL API to get real NFL game data and player rosters in your NextPlay app.

## 📋 Prerequisites

1. **Sportradar Account**: You'll need a free account at [Sportradar Developer Portal](https://developer.sportradar.com/)
2. **API Key**: Get your free API key (1,000 calls/day limit)

## 🚀 Quick Setup

### Step 1: Get Your API Key

1. Visit [Sportradar Developer Portal](https://developer.sportradar.com/)
2. Sign up for a free account
3. Add the NFL API to your account
4. Copy your API key

### Step 2: Configure NextPlay

1. Open `/src/lib/sportradar.ts`
2. Replace `YOUR_API_KEY_HERE` with your actual API key:

```typescript
const SPORTRADAR_API_KEY = 'your_actual_api_key_here';
```

### Step 3: Test the Integration

1. Start your NextPlay app: `npm run dev`
2. Go to the home page
3. Click "Refresh Games" button
4. You should see "📡 Live NFL Data" badge if successful

## 🎯 What You Get

### Real NFL Data
- **Live Games**: Current NFL games in progress
- **Upcoming Games**: Scheduled games for today
- **Recent Games**: Completed games from today
- **Player Rosters**: Full team rosters with player details

### Features
- **Auto-refresh**: Real-time game updates
- **Player Search**: Find players by name, position, or jersey number
- **Team Rosters**: View complete team lineups
- **Live Scores**: Real-time game scores and stats

## 🔧 API Endpoints Used

The integration uses these Sportradar endpoints:

- `GET /v7/en/games/{date}/schedule.json` - Today's games
- `GET /v7/en/teams/{team_id}/profile.json` - Team roster
- `GET /v7/en/players/{player_id}/profile.json` - Player details
- `GET /v7/en/games/{game_id}/statistics.json` - Game stats

## 🎮 How to Use

### Home Page
- **Refresh Games**: Click to load latest NFL data
- **Live Badge**: Shows when using real data vs demo data
- **Game Cards**: Display real team names and scores

### Game Room
- **Roster Tab**: View player rosters for both teams
- **Player Search**: Filter players by name or position
- **Player Details**: See jersey numbers, positions, and stats

### Creating Props
- Use real player names from rosters
- Create props based on actual game situations
- Get live updates during games

## 🛠️ Troubleshooting

### Common Issues

1. **"No games found"**
   - Check your API key is correct
   - Verify you have remaining API calls
   - Check if it's NFL season

2. **"Failed to load real NFL data"**
   - App will fallback to demo data
   - Check browser console for errors
   - Verify API key permissions

3. **Rate Limits**
   - Free tier: 1,000 calls/day
   - 1 call per second limit
   - Consider caching for production

### Demo Mode
If the API fails, the app automatically uses demo data:
- Kansas City Chiefs vs Buffalo Bills (live)
- San Francisco 49ers vs Dallas Cowboys (upcoming)
- Philadelphia Eagles vs Miami Dolphins (live)

## 📊 API Limits

| Plan | Calls/Day | Calls/Second | Cost |
|------|-----------|--------------|------|
| Free | 1,000 | 1 | $0 |
| Basic | 10,000 | 10 | $99/month |
| Pro | 100,000 | 100 | $499/month |

## 🔄 Data Updates

- **Games**: Updated every few minutes during live games
- **Rosters**: Updated daily during season
- **Scores**: Real-time during games
- **Stats**: Updated after each play

## 🎯 Next Steps

1. **Get API Key**: Sign up at Sportradar
2. **Test Integration**: Verify real data loads
3. **Create Props**: Use real player names
4. **Monitor Usage**: Check API call limits
5. **Upgrade Plan**: If you need more calls

## 📞 Support

- **Sportradar Docs**: [NFL API Documentation](https://developer.sportradar.com/football/docs/nfl-ig-overview)
- **NextPlay Issues**: Check browser console for errors
- **API Support**: Contact Sportradar support for API issues

---

**Ready to predict the next play with real NFL data?** 🏈⚡
