/**
 * Colapso Game Server
 * Express server with WebSocket-like polling for game updates
 */

const express = require('express');
const path = require('path');
const cors = require('cors');
const Game = require('./game');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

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

/**
 * Routes
 */

// Serve HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Get game state
app.get('/api/game/state', (req, res) => {
  const game = initGame();
  res.json(game.getGameState());
});

// Start/restart game
app.post('/api/game/start', (req, res) => {
  gameInstance = null;
  if (gameInterval) clearInterval(gameInterval);
  
  const game = initGame();
  res.json({ status: 'started', state: game.getGameState() });
});

// Get map data
app.get('/api/game/map', (req, res) => {
  const game = initGame();
  
  // Send simplified map (only showing resources and building counts)
  const mapData = game.map.map(cell => ({
    id: cell.id,
    coordinates: cell.coordinates,
    resource: cell.resource,
    conductivityActive: cell.conductivityActive,
    buildingCount: cell.buildings.length,
    buildings: cell.buildings.map(b => ({
      type: b.type,
      ownerId: b.ownerId,
      health: Math.round(b.health)
    }))
  }));
  
  res.json(mapData);
});

// Get specific cell details
app.get('/api/game/cell/:x/:y', (req, res) => {
  const game = initGame();
  const { x, y } = req.params;
  const cell = game.getCell(parseInt(x), parseInt(y));
  
  if (!cell) {
    return res.status(404).json({ error: 'Cell not found' });
  }
  
  res.json({
    id: cell.id,
    coordinates: cell.coordinates,
    resource: cell.resource,
    conductivityActive: cell.conductivityActive,
    buildings: cell.buildings.map(b => ({
      type: b.type,
      ownerId: b.ownerId,
      health: Math.round(b.health)
    }))
  });
});

// Build structure
app.post('/api/game/build', (req, res) => {
  const game = initGame();
  const { playerId, buildingType, x, y } = req.body;
  
  const result = game.buildStructure(playerId, buildingType, parseInt(x), parseInt(y));
  
  if (result.success) {
    res.json({ success: true, state: game.getGameState() });
  } else {
    res.status(400).json(result);
  }
});

// Research technology
app.post('/api/game/research', (req, res) => {
  const game = initGame();
  const { playerId } = req.body;
  
  const result = game.research(playerId);
  
  if (result.success) {
    res.json({ success: true, state: game.getGameState() });
  } else {
    res.status(400).json(result);
  }
});

// Sell resource
app.post('/api/game/sell', (req, res) => {
  const game = initGame();
  const { playerId, resourceType, amount } = req.body;
  
  const result = game.sellResource(playerId, resourceType, parseFloat(amount));
  
  if (result.success) {
    res.json({ success: true, state: game.getGameState() });
  } else {
    res.status(400).json(result);
  }
});

// Get leader details
app.get('/api/game/leader/:playerId', (req, res) => {
  const game = initGame();
  const { playerId } = req.params;
  const leader = game.leaders.find(l => l.id === playerId);
  
  if (!leader) {
    return res.status(404).json({ error: 'Leader not found' });
  }
  
  res.json(leader);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', tick: gameInstance ? gameInstance.currentTick : 0 });
});

/**
 * Start server
 */
app.listen(PORT, () => {
  console.log(`🎮 Colapso Game Server running on http://localhost:${PORT}`);
  console.log('Initializing game...');
  initGame();
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  if (gameInterval) clearInterval(gameInterval);
  process.exit(0);
});
