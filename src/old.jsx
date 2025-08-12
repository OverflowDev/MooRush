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
  const gameAreaRef = useRef(null);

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
      
      // Avoid spawning on the cow mascot area (bottom left 96x96 pixels)
      let x, y;
      do {
        x = Math.random() * (areaWidth - 50);
        y = Math.random() * (areaHeight - 50);
      } while (x < 96 && y > areaHeight - 96); // Avoid cow area

      setMilkBottles((prev) => [...prev, { id, x, y, isGolden }]);

      // Remove after 1s (or 2s if slow motion is active)
      const removeTime = activePowerUps.slowMotion ? 2000 : 1000;
      setTimeout(() => {
        setMilkBottles((prev) => prev.filter((milk) => milk.id !== id));
      }, removeTime);
    }, spawnRate);

    return () => clearInterval(spawnInterval);
  }, [gameActive, spawnRate, activePowerUps.slowMotion]);

  // Spawn power-ups (increased frequency)
  useEffect(() => {
    if (!gameActive) return;

    const powerUpInterval = setInterval(() => {
      if (Math.random() < 0.3) { // Increased to 30% chance every 3 seconds
        const gameArea = gameAreaRef.current;
        if (!gameArea) return;

        const areaWidth = gameArea.offsetWidth;
        const areaHeight = gameArea.offsetHeight;
        const powerUpTypes = ['doublePoints', 'timeFreeze', 'slowMotion'];
        const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];

        const id = Date.now() + Math.random();
        
        // Avoid spawning on the cow mascot area
        let x, y;
        do {
          x = Math.random() * (areaWidth - 50);
          y = Math.random() * (areaHeight - 50);
        } while (x < 96 && y > areaHeight - 96);

        setPowerUps((prev) => [...prev, { id, x, y, type }]);

        // Remove after 5s (increased duration)
        setTimeout(() => {
          setPowerUps((prev) => prev.filter((powerUp) => powerUp.id !== id));
        }, 5000);
      }
    }, 2000); // Reduced interval to 2 seconds

    return () => clearInterval(powerUpInterval);
  }, [gameActive]);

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
      playSound(800, 0.3, 'square'); // Higher pitch for golden
    } else {
      playSound(400, 0.2, 'sine'); // Lower pitch for regular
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
            vy: particle.vy + 0.5, // gravity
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-yellow-400 to-yellow-200 font-sans p-4">
      <h1 className="text-4xl md:text-5xl font-black mb-3 flex items-center gap-2 text-center text-gray-800 tracking-wider">
        🥛 MOO MILK RUSH 🐮
      </h1>

      {/* Separated score display with bold fonts */}
      <div className="grid grid-cols-2 gap-8 mb-4 text-xl font-black text-gray-800">
        <div className="text-center">
          <div className="text-2xl font-black text-blue-600">Score</div>
          <div className="text-3xl font-black text-blue-800">{score}</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-black text-green-600">High Score</div>
          <div className="text-3xl font-black text-green-800">{highScore}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-4 text-xl font-black text-gray-800">
        <div className="text-center">
          <div className="text-2xl font-black text-red-600">Time</div>
          <div className="text-3xl font-black text-red-800">{timeLeft}s</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-black text-purple-600">Speed</div>
          <div className="text-3xl font-black text-purple-800">{Math.round(1000/spawnRate)}/s</div>
        </div>
      </div>

      {/* Power-up indicators */}
      <div className="flex gap-2 mb-4">
        {activePowerUps.doublePoints && (
          <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-black animate-pulse">
            2x POINTS!
          </div>
        )}
        {activePowerUps.timeFreeze && (
          <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-black animate-pulse">
            TIME FROZEN!
          </div>
        )}
        {activePowerUps.slowMotion && (
          <div className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-black animate-pulse">
            SLOW MOTION!
          </div>
        )}
      </div>

      <div
        ref={gameAreaRef}
        className="relative w-full max-w-[500px] h-[400px] bg-yellow-50 border-4 border-yellow-300 rounded-xl overflow-hidden shadow-xl"
        onTouchStart={handleTouchStart}
      >
        {/* Cow mascot (not apple) */}
        <div className="absolute bottom-0 left-0 w-24 h-24 flex items-center justify-center z-10">
          <span className="text-6xl animate-bounce">🐮</span>
        </div>

        {/* Milk bottles with better styling */}
        {milkBottles.map((milk) => (
          <div
            key={milk.id}
            className={`absolute w-12 h-12 cursor-pointer transition-all duration-150 hover:scale-110 ${
              milk.isGolden ? "drop-shadow-[0_0_10px_gold] animate-pulse" : ""
            } ${activePowerUps.slowMotion ? "animate-pulse" : ""}`}
            style={{ left: milk.x, top: milk.y }}
            onClick={() => collectMilk(milk.id, milk.isGolden, milk.x, milk.y)}
          >
            <span className={`text-4xl ${milk.isGolden ? 'text-yellow-500' : 'text-blue-400'}`}>
              {milk.isGolden ? '🥛' : '🥛'}
            </span>
          </div>
        ))}

        {/* Power-ups with emoji icons */}
        {powerUps.map((powerUp) => (
          <div
            key={powerUp.id}
            className="absolute w-10 h-10 cursor-pointer animate-bounce drop-shadow-[0_0_8px_#FF6B6B]"
            style={{ left: powerUp.x, top: powerUp.y }}
            onClick={() => collectPowerUp(powerUp.id, powerUp.type, powerUp.x, powerUp.y)}
          >
            <span className="text-3xl">
              {powerUp.type === 'doublePoints' ? '⚡' :
               powerUp.type === 'timeFreeze' ? '❄️' : '🐌'}
            </span>
          </div>
        ))}

        {/* Particles */}
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute w-2 h-2 rounded-full pointer-events-none"
            style={{
              left: particle.x,
              top: particle.y,
              backgroundColor: particle.color,
              opacity: particle.life,
              transform: `scale(${particle.life})`
            }}
          />
        ))}

        {/* Overlay */}
        {!gameActive && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-black mb-4 text-gray-800">
                {timeLeft === 0 ? `GAME OVER! Score: ${score}` : "MOO MILK RUSH"}
              </h2>
              <button
                onClick={startGame}
                className="px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-lg font-black rounded-lg shadow-md transition-colors text-gray-800"
              >
                {timeLeft === 0 ? "PLAY AGAIN" : "START GAME"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-4 text-sm text-gray-600 text-center max-w-md font-bold">
        <p>Click milk bottles to collect points! 🥛</p>
        <p>Golden bottles = 5 points, Regular = 1 point</p>
        <p>Collect power-ups for special abilities!</p>
      </div>
    </div>
  );
}
