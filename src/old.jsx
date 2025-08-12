import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [milkBottles, setMilkBottles] = useState([]);
  const [gameActive, setGameActive] = useState(false);
  const [particles, setParticles] = useState([]);
  const [powerUps, setPowerUps] = useState([]);
  const [activePowerUps, setActivePowerUps] = useState({
    doublePoints: false,
    timeFreeze: false,
    slowMotion: false
  });
  const [spawnRate, setSpawnRate] = useState(700);
  const [gameTime, setGameTime] = useState(0);
  const [screenSize, setScreenSize] = useState('desktop');
  const gameAreaRef = useRef(null);

  // Detect screen size
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) setScreenSize('mobile');
      else if (width < 1024) setScreenSize('tablet');
      else setScreenSize('desktop');
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Simple sound effects using Web Audio API
  const playSound = (frequency, duration, type = 'sine') => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  // Load high score from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('mooMilkRushHighScore');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  // Save high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('mooMilkRushHighScore', score.toString());
    }
  }, [score, highScore]);

  // Start game
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setGameActive(true);
    setMilkBottles([]);
    setParticles([]);
    setPowerUps([]);
    setActivePowerUps({
      doublePoints: false,
      timeFreeze: false,
      slowMotion: false
    });
    setSpawnRate(700);
    setGameTime(0);
  };

  // Timer with power-up effects
  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const interval = activePowerUps.timeFreeze ? 999999 : 1000;
      const timer = setInterval(() => {
        setTimeLeft((t) => t - 1);
        setGameTime((gt) => gt + 1);
      }, interval);
      return () => clearInterval(timer);
    }
    if (timeLeft === 0) setGameActive(false);
  }, [timeLeft, gameActive, activePowerUps.timeFreeze]);

  // Difficulty progression
  useEffect(() => {
    if (gameActive && gameTime > 0) {
      const newSpawnRate = Math.max(300, 700 - Math.floor(gameTime / 5) * 50);
      setSpawnRate(newSpawnRate);
    }
  }, [gameTime, gameActive]);

  // Spawn milk bottles
  useEffect(() => {
    if (!gameActive) return;

    const spawnInterval = setInterval(() => {
      const gameArea = gameAreaRef.current;
      if (!gameArea) return;

      const areaWidth = gameArea.offsetWidth;
      const areaHeight = gameArea.offsetHeight;

      const id = Date.now() + Math.random();
      const isGolden = Math.random() < 0.15;
      
      // Adjust spawn area based on screen size
      const cowAreaSize = screenSize === 'mobile' ? 60 : 96;
      const itemSize = screenSize === 'mobile' ? 32 : 48;
      
      let x, y;
      do {
        x = Math.random() * (areaWidth - itemSize);
        y = Math.random() * (areaHeight - itemSize);
      } while (x < cowAreaSize && y > areaHeight - cowAreaSize);

      setMilkBottles((prev) => [...prev, { id, x, y, isGolden }]);

      // Remove after 1s (or 2s if slow motion is active)
      const removeTime = activePowerUps.slowMotion ? 2000 : 1000;
      setTimeout(() => {
        setMilkBottles((prev) => prev.filter((milk) => milk.id !== id));
      }, removeTime);
    }, spawnRate);

    return () => clearInterval(spawnInterval);
  }, [gameActive, spawnRate, activePowerUps.slowMotion, screenSize]);

  // Spawn power-ups (increased frequency)
  useEffect(() => {
    if (!gameActive) return;

    const powerUpInterval = setInterval(() => {
      if (Math.random() < 0.3) {
        const gameArea = gameAreaRef.current;
        if (!gameArea) return;

        const areaWidth = gameArea.offsetWidth;
        const areaHeight = gameArea.offsetHeight;
        const powerUpTypes = ['doublePoints', 'timeFreeze', 'slowMotion'];
        const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];

        const id = Date.now() + Math.random();
        
        // Adjust spawn area based on screen size
        const cowAreaSize = screenSize === 'mobile' ? 60 : 96;
        const itemSize = screenSize === 'mobile' ? 32 : 40;
        
        let x, y;
        do {
          x = Math.random() * (areaWidth - itemSize);
          y = Math.random() * (areaHeight - itemSize);
        } while (x < cowAreaSize && y > areaHeight - cowAreaSize);

        setPowerUps((prev) => [...prev, { id, x, y, type }]);

        // Remove after 5s
        setTimeout(() => {
          setPowerUps((prev) => prev.filter((powerUp) => powerUp.id !== id));
        }, 5000);
      }
    }, 2000);

    return () => clearInterval(powerUpInterval);
  }, [gameActive, screenSize]);

  // Create particle effect
  const createParticles = (x, y, color, count = 8) => {
    const newParticles = [];
    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: Date.now() + Math.random(),
        x: x + 25,
        y: y + 25,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        color,
        life: 1
      });
    }
    setParticles((prev) => [...prev, ...newParticles]);
  };

  // Handle milk collection
  const collectMilk = (id, isGolden, x, y) => {
    const basePoints = isGolden ? 5 : 1;
    const multiplier = activePowerUps.doublePoints ? 2 : 1;
    const points = basePoints * multiplier;
    
    setScore((s) => s + points);
    
    // Sound effects
    if (isGolden) {
      playSound(800, 0.3, 'square');
    } else {
      playSound(400, 0.2, 'sine');
    }

    // Particle effects
    createParticles(x, y, isGolden ? '#FFD700' : '#87CEEB', 12);
    
    setMilkBottles((prev) => prev.filter((milk) => milk.id !== id));
  };

  // Handle power-up collection
  const collectPowerUp = (id, type, x, y) => {
    // Different sound for each power-up
    switch(type) {
      case 'doublePoints':
        playSound(600, 0.4, 'sawtooth');
        break;
      case 'timeFreeze':
        playSound(300, 0.5, 'triangle');
        break;
      case 'slowMotion':
        playSound(500, 0.3, 'square');
        break;
    }

    // Activate power-up
    setActivePowerUps((prev) => ({ ...prev, [type]: true }));

    // Particle effects
    createParticles(x, y, '#FF6B6B', 15);

    // Deactivate after duration
    setTimeout(() => {
      setActivePowerUps((prev) => ({ ...prev, [type]: false }));
    }, type === 'timeFreeze' ? 5000 : 8000);

    setPowerUps((prev) => prev.filter((powerUp) => powerUp.id !== id));
  };

  // Particle animation
  useEffect(() => {
    if (particles.length === 0) return;

    const interval = setInterval(() => {
      setParticles((prev) => 
        prev
          .map(particle => ({
            ...particle,
            x: particle.x + particle.vx,
            y: particle.y + particle.vy,
            vy: particle.vy + 0.5,
            life: particle.life - 0.02
          }))
          .filter(particle => particle.life > 0)
      );
    }, 16);

    return () => clearInterval(interval);
  }, [particles]);

  // Mobile touch support
  const handleTouchStart = (e) => {
    e.preventDefault();
  };

  // Handle Moo click
  const handleMooClick = () => {
    window.open('https://x.com/lamumudotxyz', '_blank');
  };

  // Handle Tweet Score
  const handleTweetScore = () => {
    const gameUrl = window.location.href; // Will be replaced with actual deployed URL
    const tweetText = `I just finished playing Moo Rush on ${gameUrl} with a score of ${score}! 🐮 @lamumudotxyz`;
    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    window.open(tweetUrl, '_blank');
  };

  // Get responsive sizes
  const getResponsiveSizes = () => {
    switch(screenSize) {
      case 'mobile':
        return {
          titleSize: 'text-2xl md:text-3xl',
          scoreSize: 'text-lg md:text-xl',
          gameArea: 'w-full h-[300px] md:h-[350px] max-w-[400px]',
          cowSize: 'w-16 h-16 md:w-20 md:h-20',
          cowEmoji: 'text-4xl md:text-5xl',
          milkSize: 'w-8 h-8 md:w-10 md:h-10',
          milkEmoji: 'text-2xl md:text-3xl',
          powerUpSize: 'w-8 h-8 md:w-10 md:h-10',
          powerUpEmoji: 'text-xl md:text-2xl',
          buttonSize: 'px-4 py-2 md:px-6 md:py-3 text-sm md:text-lg'
        };
      case 'tablet':
        return {
          titleSize: 'text-3xl md:text-4xl',
          scoreSize: 'text-xl md:text-2xl',
          gameArea: 'w-full h-[400px] max-w-[500px]',
          cowSize: 'w-20 h-20 md:w-24 md:h-24',
          cowEmoji: 'text-5xl md:text-6xl',
          milkSize: 'w-10 h-10 md:w-12 md:h-12',
          milkEmoji: 'text-3xl md:text-4xl',
          powerUpSize: 'w-10 h-10 md:w-12 md:h-12',
          powerUpEmoji: 'text-2xl md:text-3xl',
          buttonSize: 'px-5 py-3 md:px-6 md:py-3 text-base md:text-lg'
        };
      default: // desktop
        return {
          titleSize: 'text-4xl md:text-5xl',
          scoreSize: 'text-xl md:text-2xl',
          gameArea: 'w-full h-[400px] max-w-[500px]',
          cowSize: 'w-24 h-24',
          cowEmoji: 'text-6xl',
          milkSize: 'w-12 h-12',
          milkEmoji: 'text-4xl',
          powerUpSize: 'w-10 h-10',
          powerUpEmoji: 'text-3xl',
          buttonSize: 'px-6 py-3 text-lg'
        };
    }
  };

  const sizes = getResponsiveSizes();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-yellow-400 to-yellow-200 font-sans p-2 sm:p-4">
      <h1 className={`${sizes.titleSize} font-black mb-2 md:mb-3 flex items-center gap-1 md:gap-2 text-center text-gray-800 tracking-wider`}>
        MOO RUSH BY OVERFLOW
      </h1>

      {/* Responsive score display */}
      <div className="grid grid-cols-2 gap-4 md:gap-8 mb-2 md:mb-4 text-sm md:text-xl font-black text-gray-800">
        <div className="text-center">
          <div className={`${sizes.scoreSize} font-black text-blue-600`}>Score</div>
          <div className={`${sizes.scoreSize} font-black text-blue-800`}>{score}</div>
        </div>
        <div className="text-center">
          <div className={`${sizes.scoreSize} font-black text-green-600`}>High Score</div>
          <div className={`${sizes.scoreSize} font-black text-green-800`}>{highScore}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:gap-8 mb-2 md:mb-4 text-sm md:text-xl font-black text-gray-800">
        <div className="text-center">
          <div className={`${sizes.scoreSize} font-black text-red-600`}>Time</div>
          <div className={`${sizes.scoreSize} font-black text-red-800`}>{timeLeft}s</div>
        </div>
        <div className="text-center">
          <div className={`${sizes.scoreSize} font-black text-purple-600`}>Speed</div>
          <div className={`${sizes.scoreSize} font-black text-purple-800`}>{Math.round(1000/spawnRate)}/s</div>
        </div>
      </div>

      {/* Social links - moved above game card */}
      <div className="mb-2 md:mb-4 text-center">
        <div className="text-xs md:text-sm font-black text-gray-700 flex flex-col md:flex-row gap-1 md:gap-4 justify-center items-center">
          
          <span className="text-purple-600">
            <a 
              href="https://x.com/ade_overflow" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-purple-600 hover:text-purple-800 font-black text-md"
            >
              @ade_overflow
            </a>
          </span>
          <span className="text-indigo-600">
            Discord: Overflow001
          </span>
        </div>
      </div>

      {/* Power-up indicators */}
      <div className="flex gap-1 md:gap-2 mb-2 md:mb-4 flex-wrap justify-center">
        {activePowerUps.doublePoints && (
          <div className="bg-red-500 text-white px-2 py-1 md:px-3 md:py-1 rounded-full text-xs md:text-sm font-black animate-pulse">
            2x POINTS!
          </div>
        )}
        {activePowerUps.timeFreeze && (
          <div className="bg-blue-500 text-white px-2 py-1 md:px-3 md:py-1 rounded-full text-xs md:text-sm font-black animate-pulse">
            TIME FROZEN!
          </div>
        )}
        {activePowerUps.slowMotion && (
          <div className="bg-purple-500 text-white px-2 py-1 md:px-3 md:py-1 rounded-full text-xs md:text-sm font-black animate-pulse">
            SLOW MOTION!
          </div>
        )}
      </div>

      <div
        ref={gameAreaRef}
        className={`relative ${sizes.gameArea} bg-yellow-50 border-2 md:border-4 border-yellow-300 rounded-lg md:rounded-xl overflow-hidden shadow-lg md:shadow-xl`}
        onTouchStart={handleTouchStart}
      >
        {/* Clickable cow mascot */}
        <div 
          className={`absolute bottom-0 left-0 ${sizes.cowSize} flex items-center justify-center z-10 cursor-pointer hover:scale-110 transition-transform duration-200`}
          onClick={handleMooClick}
          title="Visit @lamumudotxyz on X"
        >
          <span className={`${sizes.cowEmoji} animate-bounce`}>🐮</span>
        </div>

        {/* Responsive milk bottles */}
        {milkBottles.map((milk) => (
          <div
            key={milk.id}
            className={`absolute ${sizes.milkSize} cursor-pointer transition-all duration-150 hover:scale-110 ${
              milk.isGolden ? "drop-shadow-[0_0_10px_gold] animate-pulse" : ""
            } ${activePowerUps.slowMotion ? "animate-pulse" : ""}`}
            style={{ left: milk.x, top: milk.y }}
            onClick={() => collectMilk(milk.id, milk.isGolden, milk.x, milk.y)}
          >
            <span className={`${sizes.milkEmoji} ${milk.isGolden ? 'text-yellow-500' : 'text-blue-400'}`}>
              {milk.isGolden ? '🥛' : '🥛'}
            </span>
          </div>
        ))}

        {/* Responsive power-ups */}
        {powerUps.map((powerUp) => (
          <div
            key={powerUp.id}
            className={`absolute ${sizes.powerUpSize} cursor-pointer animate-bounce drop-shadow-[0_0_8px_#FF6B6B]`}
            style={{ left: powerUp.x, top: powerUp.y }}
            onClick={() => collectPowerUp(powerUp.id, powerUp.type, powerUp.x, powerUp.y)}
          >
            <span className={sizes.powerUpEmoji}>
              {powerUp.type === 'doublePoints' ? '⚡' :
               powerUp.type === 'timeFreeze' ? '❄️' : '🐌'}
            </span>
          </div>
        ))}

        {/* Particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute w-1 h-1 md:w-2 md:h-2 rounded-full pointer-events-none"
            style={{
              left: particle.x,
              top: particle.y,
              backgroundColor: particle.color,
              opacity: particle.life,
              transform: `scale(${particle.life})`
            }}
          />
        ))}

        {/* Responsive overlay */}
        {!gameActive && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center">
            <div className="text-center p-4">
              <h2 className="text-lg md:text-2xl font-black mb-2 md:mb-4 text-gray-800">
                {timeLeft === 0 ? `GAME OVER! Score: ${score}` : "MOO MILK RUSH"}
              </h2>
              <div className="flex flex-col gap-2 md:gap-3">
                <button
                  onClick={startGame}
                  className={`${sizes.buttonSize} bg-yellow-400 hover:bg-yellow-500 font-black rounded-lg shadow-md transition-colors text-gray-800`}
                >
                  {timeLeft === 0 ? "PLAY AGAIN" : "START GAME"}
                </button>
                {timeLeft === 0 && (
                  <button
                    onClick={handleTweetScore}
                    className={`${sizes.buttonSize} bg-blue-400 hover:bg-blue-500 font-black rounded-lg shadow-md transition-colors text-white flex items-center justify-center gap-2`}
                  >
                    <span>🐦</span>
                    Tweet Score
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Responsive instructions */}
      <div className="mt-2 md:mb-4 text-xs md:text-sm text-gray-600 text-center max-w-md font-bold px-2">
        <p>Click milk bottles to collect points! 🥛</p>
        <p>Golden bottles = 5 points, Regular = 1 point</p>
        <p>Collect power-ups for special abilities!</p>
      </div>
    </div>
  );
}
