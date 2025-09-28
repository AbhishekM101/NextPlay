# NextPlay - Real-time Sports Predictions

A modern, real-time sports prediction app built with React, TypeScript, and SQLite. Users can create and join live predictions during games, chat with other fans, and compete on leaderboards.

## 🚀 Features

### Core Features
- **Real-time Predictions**: Create and join live props during games
- **SQLite Database**: Local database for users, games, props, and transactions
- **Authentication**: User registration and login system
- **Live Updates**: WebSocket-powered real-time game events
- **Mobile Optimized**: Responsive design with touch-friendly interactions

### Social Features
- **Live Chat**: Real-time chat during games
- **Quick Predictions**: One-tap predictions for common outcomes
- **Watch Parties**: Group viewing experience with social features
- **User Profiles**: Personal stats and achievements

### Advanced Features
- **Prop Creation**: Custom binary and over/under predictions
- **Auto-lock System**: Props lock automatically based on time or game events
- **Payout System**: Automatic winner determination and coin distribution
- **Achievement System**: Unlock badges and track progress
- **Leaderboards**: Rankings by coins, wins, and hit rate

### Wallet System
- **PlayCoins**: Virtual currency for predictions
- **Daily Bonuses**: Claim daily rewards
- **Transaction History**: Track all coin movements
- **Faucet System**: Get coins when running low

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI**: Tailwind CSS, shadcn/ui components
- **Database**: SQLite with better-sqlite3
- **State Management**: Zustand
- **Real-time**: WebSocket simulation
- **Routing**: React Router DOM
- **Icons**: Lucide React

## 📱 Mobile Features

- **Touch Optimized**: 44px minimum touch targets
- **Responsive Design**: Works on all screen sizes
- **Mobile-First**: Optimized for mobile devices
- **Landscape Support**: Works in both orientations
- **Progressive Web App**: Installable on mobile devices

## 🎮 How to Play

1. **Sign Up**: Create an account with your username
2. **Join Games**: Browse live games and join game rooms
3. **Make Predictions**: Create custom props or use quick predictions
4. **Chat**: Discuss the game with other fans
5. **Win Coins**: Correct predictions earn you PlayCoins
6. **Climb Leaderboards**: Compete with other players

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd snap-stake-sync
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## 🎯 Game Flow

1. **Game Room**: Join a live game room
2. **Live Tile**: See current game state (score, quarter, down, etc.)
3. **Create Props**: Set up custom predictions with stakes and lock times
4. **Join Props**: Stake coins on predictions you believe in
5. **Auto-Resolution**: Props resolve automatically based on game events
6. **Payouts**: Winners receive coins from the pool

## 🏆 Achievement System

- **First Win**: Win your first prediction
- **Win Streak**: Win 5 predictions in a row
- **High Roller**: Stake 100+ coins in a single prop
- **Prop Creator**: Create 10 custom props
- **Social Butterfly**: Join 50+ props
- **Prediction Master**: Achieve 80%+ hit rate

## 💰 PlayCoins Economy

- **Starting Balance**: 1,000 PlayCoins
- **Daily Bonus**: 100 PlayCoins per day
- **Faucet**: 50 PlayCoins when balance < 10
- **Winning**: Earn coins from successful predictions
- **Staking**: Risk coins to potentially win more

## 🔧 Development

### Project Structure
```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── lib/           # Utilities and services
├── types/         # TypeScript type definitions
├── hooks/         # Custom React hooks
└── main.tsx       # App entry point
```

### Key Components
- `AuthModal`: User authentication
- `GameRoom`: Main game interface
- `PropCard`: Individual prediction display
- `Chat`: Real-time messaging
- `QuickPredict`: One-tap predictions
- `LiveTile`: Game state display

### Database Schema
- **Users**: User profiles and stats
- **Games**: Game information and state
- **Props**: Prediction details and participants
- **Transactions**: Coin movements and history
- **Moments**: Game events and highlights

## 🎨 Design System

- **Colors**: Blue/purple gradient theme
- **Typography**: Modern, readable fonts
- **Animations**: Smooth transitions and hover effects
- **Icons**: Consistent Lucide icon set
- **Responsive**: Mobile-first design approach

## 🔮 Future Enhancements

- **Real Sports Data**: Integrate with live sports APIs
- **More Sports**: Support for NBA, MLB, NHL
- **Tournaments**: Organized prediction competitions
- **Social Features**: Friends, following, and sharing
- **Advanced Stats**: Detailed analytics and insights
- **Push Notifications**: Game alerts and prop updates

## 📄 License

This project is for educational and demonstration purposes. PlayCoins have no monetary value.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For questions or issues, please open a GitHub issue or contact the development team.

---

**NextPlay** - Where every play matters! 🏈⚡