const express = require('express');

class GameRouteHandler {

  constructor(gameManager) {
    this.gameManager = gameManager;
    this.router = express.Router();
    this.initRoutes();
  }

  initRoutes() {
    // Get game state
    this.router.get('/game/state', (req, res) => {
      const game = this.gameManager.initGame();
      res.json(game.getGameState());
    });

    // Start/restart game
    this.router.post('/game/start', (req, res) => {
      this.gameManager.disposeGame();
      const game = this.gameManager.initGame();
      res.json({ status: 'started', state: game.getGameState() });
    });

    // Get map data
    this.router.get('/game/map', (req, res) => {
      const game = this.gameManager.initGame();
      
      // Send simplified map (only showing resources and building counts)
      const mapData = this.gameManager.map.grid.map(cell => ({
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
    this.router.get('/game/cell/:x/:y', (req, res) => {
      const game = this.gameManager.initGame();
      const { x, y } = req.params;
      // TODO: usar la entidad Map
      // TODO: Demeter violation
      const cell = this.gameManager.map.getCell(parseInt(x), parseInt(y));
      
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
    this.router.post('/game/build', (req, res) => {
      const game = this.gameManager.initGame();
      console.log('Build request body:', req.body);
      const { playerId, buildingType, x, y } = req.body;

      
      const result = this.gameManager.leadersManager.buildStructure(playerId, buildingType, parseInt(x), parseInt(y));
      
      if (result.success) {
        res.json({ success: true, state: game.getGameState() });
      } else {
        res.status(400).json(result);
      }
    });

    // Research technology
    this.router.post('/game/research', (req, res) => {
      const game = this.gameManager.initGame();
      const { playerId } = req.body;
      
      const result = this.gameManager.leadersManager.research(playerId);
      
      if (result.success) {
        res.json({ success: true, state: game.getGameState() });
      } else {
        res.status(400).json(result);
      }
    });

    // Sell resource
    this.router.post('/game/sell', (req, res) => {
      const game = this.gameManager.initGame();
      const { playerId, resourceType, amount } = req.body;
      
      const result = this.gameManager.resourceManager.sellResource(playerId, resourceType, parseFloat(amount));
      
      if (result.success) {
        res.json({ success: true, state: game.getGameState() });
      } else {
        res.status(400).json(result);
      }
    });

    // Get leader details
    this.router.get('/game/leader/:playerId', (req, res) => {
      const game = this.gameManager.initGame();
      const { playerId } = req.params;
      const leader = this.gameManager.leadersManager.getLeader(playerId);
      
      if (!leader) {
        return res.status(404).json({ error: 'Leader not found' });
      }
      
      res.json(leader);
    });

    // Health check
    this.router.get('/health', (req, res) => {
      res.json({ status: 'ok', tick: this.gameManager.gameInstance ? this.gameManager.gameInstance.currentTick : 0 });
    });
  }

  getRouter() {
    return this.router;
  }
}
  

module.exports = GameRouteHandler;