const express = require('express');
const router = express.Router();
// require init_game

// Get game state
router.get('/game/state', (req, res) => {
  const game = initGame();
  res.json(game.getGameState());
});

// Start/restart game
router.post('/game/start', (req, res) => {
  gameInstance = null;
  if (gameInterval) clearInterval(gameInterval);
  
  const game = initGame();
  res.json({ status: 'started', state: game.getGameState() });
});

// Get map data
router.get('/game/map', (req, res) => {
  const game = initGame();
  
  // Send simplified map (only showing resources and building counts)
  const mapData = game.getMap().map(cell => ({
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
router.get('/game/cell/:x/:y', (req, res) => {
  const game = initGame();
  const { x, y } = req.params;
  // TODO: usar la entidad Map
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
router.post('/game/build', (req, res) => {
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
router.post('/game/research', (req, res) => {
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
router.post('/game/sell', (req, res) => {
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
router.get('/game/leader/:playerId', (req, res) => {
  const game = initGame();
  const { playerId } = req.params;
  const leader = game.leaders.find(l => l.id === playerId);
  
  if (!leader) {
    return res.status(404).json({ error: 'Leader not found' });
  }
  
  res.json(leader);
});

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', tick: gameInstance ? gameInstance.currentTick : 0 });
});

module.exports = router;