#  Moo_rush 🐮

A fun and addictive browser-based milk collection game built with React and TailwindCSS. Collect milk bottles, grab power-ups, and achieve the highest score possible in this delightful farming adventure!

![Moo_rush Game](https://img.shields.io/badge/Game-Moo_rush-brightgreen)
![React](https://img.shields.io/badge/React-19.1.1-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1.11-38B2AC)
![Vite](https://img.shields.io/badge/Vite-7.1.2-purple)

## 🎮 How to Play

### Basic Gameplay
- **Objective**: Collect as many milk bottles as possible within 30 seconds
- **Controls**: Click or tap on milk bottles to collect them
- **Scoring**: 
  - Regular milk bottles = 1 point
  - Golden milk bottles = 5 points
- **Timer**: 30-second countdown timer

### Game Mechanics

#### 🥛 Milk Collection
- Milk bottles spawn randomly across the game area
- Regular bottles appear as white milk containers
- Golden bottles have a golden glow and pulse animation
- Bottles disappear after 1 second if not collected
- Spawn rate increases over time for progressive difficulty

#### ⚡ Power-ups
Three special power-ups can appear during gameplay:

1. **Double Points** 🔴
   - Duration: 8 seconds
   - Effect: All milk bottles worth 2x points
   - Visual: Red indicator with "2x POINTS!" text

2. **Time Freeze** 🔵
   - Duration: 5 seconds
   - Effect: Pauses the countdown timer
   - Visual: Blue indicator with "TIME FROZEN!" text

3. **Slow Motion** 🟣
   - Duration: 8 seconds
   - Effect: Milk bottles move slower and last longer
   - Visual: Purple indicator with "SLOW MOTION!" text

#### 🏆 Scoring System
- **High Score Tracking**: Automatically saves your best score using localStorage
- **Real-time Score Display**: Current score and high score shown during gameplay
- **Score Multipliers**: Power-ups can multiply your points

## ✨ Features

### 🎨 Visual Effects
- **Particle System**: Colorful particle bursts when collecting items
- **Animations**: 
  - Bouncing Moo mascot (clickable - links to @lamumudotxyz)
  - Pulsing golden milk bottles
  - Power-up bounce effects
  - Particle physics with gravity
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Clean, playful interface with gradients and shadows

### 🎮 Audio Experience
- **Sound Effects**:
  - Regular milk collection sound (400Hz sine wave)
  - Golden milk collection sound (800Hz square wave)
  - Power-up collection sounds (different frequencies and waveforms)
- **Web Audio API**: Built-in sound generation for reliable playback

### 📱 Mobile Support
- **Touch Controls**: Optimized for mobile devices
- **Responsive Layout**: Adapts to different screen sizes
- **Touch Event Handling**: Prevents unwanted scrolling during gameplay

### 🎯 Progressive Difficulty
- **Dynamic Spawn Rate**: Milk bottles spawn faster as time progresses
- **Speed Indicator**: Shows current spawn rate in real-time
- **Minimum Spawn Rate**: Caps at 300ms for playability

### 📄 Data Persistence
- **Local Storage**: High scores automatically saved
- **Cross-Session**: Scores persist between browser sessions
- **No Server Required**: Everything runs locally

### 📄 Social Integration
- **Clickable Mascot**: Click the bouncing Moo emoji to visit @lamumudotxyz on X
- **Developer Credits**: Links to @ade_overflow and Discord: Overflow001
- **Social Links**: Easy access to project and developer profiles

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd lamumu
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` (or the URL shown in your terminal)

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` folder, ready for deployment.

## 📄 Technical Details

### Tech Stack
- **Frontend Framework**: React 19.1.1
- **Build Tool**: Vite 7.1.2
- **Styling**: TailwindCSS 4.1.11
- **Package Manager**: npm

### Key Components
- **Game State Management**: React hooks (useState, useEffect, useRef)
- **Animation System**: CSS animations + JavaScript particle physics
- **Audio System**: Web Audio API with built-in sound generation
- **Storage**: Browser localStorage API
- **Responsive Design**: TailwindCSS utility classes

### Performance Features
- **Optimized Rendering**: Efficient React component updates
- **Memory Management**: Proper cleanup of intervals and event listeners
- **Responsive Assets**: Dynamic sizing based on screen size
- **Smooth Animations**: 60fps particle system

## 🎮 Game Strategy Tips

### Beginner Tips
1. **Start Slow**: Focus on accuracy over speed initially
2. **Prioritize Golden Milk**: Golden bottles are worth 5x more points
3. **Watch the Timer**: Keep an eye on the countdown

### Advanced Strategies
1. **Power-up Timing**: Save power-ups for when many bottles are on screen
2. **Speed Management**: The game gets faster - prepare for the challenge
3. **High Score Chasing**: Use localStorage to track your progress

### Power-up Combinations
- **Double Points + Time Freeze**: Maximize scoring during frozen time
- **Slow Motion + Double Points**: More time to collect with multipliers
- **All Three Active**: Ultimate scoring opportunity

## 🐛 Troubleshooting

### Common Issues

**Game won't start**
- Check if JavaScript is enabled
- Refresh the page and try again

**Sounds not playing**
- Some browsers block autoplay
- Click anywhere on the page to enable audio
- Check browser audio settings

**Mobile touch issues**
- Ensure you're using a modern mobile browser
- Try refreshing the page

### Browser Compatibility
- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📱 Responsive Design

### Device Support
- **Mobile**: < 640px - Optimized for touch with smaller elements
- **Tablet**: 640px - 1024px - Balanced sizing for touch interaction
- **Desktop**: > 1024px - Full-sized elements with mouse optimization

### Responsive Features
- **Dynamic Sizing**: All elements scale appropriately
- **Touch Optimization**: Larger touch targets on mobile
- **Adaptive Layouts**: Game area adjusts to screen size
- **Flexible UI**: Score displays and controls adapt to device

## 📄 Contributing

Feel free to contribute to this project! Some ideas for improvements:

- Additional power-up types
- Different game modes
- Sound customization options
- More particle effects
- Leaderboard system
- Achievement system

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📄 Acknowledgments

- **Developer**: [@ade_overflow](https://x.com/ade_overflow)
- **Project**: [@lamumudotxyz](https://x.com/lamumudotxyz)
- **Discord**: Overflow001
- **UI Framework**: TailwindCSS
- **Build Tool**: Vite

---

**Enjoy playing Moo_rush! 🥛**

*Challenge your friends to beat your high score and become the ultimate milk collector!*
