const Game = require('../core/game');

// Game instance
let gameInstance = null;
let gameInterval = null;

/**
 * Initialize or get current game
 */
function initGame() {
  if (!gameInstance) {
    gameInstance = new Game(10, 2); // 10x10 map, 2 players
    
    // Start game loop
    let tickCount = 0;
    gameInterval = setInterval(() => {
      if (gameInstance && gameInstance.gameActive) {
        gameInstance.tick();
        tickCount++;
        
        // Log every 10 ticks
        if (tickCount % 10 === 0) {
          console.log(`Tick ${gameInstance.currentTick}: Population=${gameInstance.globalPopulation.toFixed(0)}, Gas=${gameInstance.globalGas.toFixed(0)}, Copper=${gameInstance.globalCopper.toFixed(0)}`);
        }
      }
    }, 1000); // 1 tick per second
  }
  
  return gameInstance;
}