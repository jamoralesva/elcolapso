
const Map = require('./core/map');
const Market = require('./core/market');
const LeadersManager = require('./core/leaders_manager');
const ResourceManager = require('./core/resources_manager');
const ProductionSystem = require('./core/production_system');
const DisasterSystem = require('./core/disaster_system');
const Game = require('./core/game');

class GameManager {

  gameInstance

  constructor() {
    this.gameInstance = null;
    this.gameInterval = null;
  }

  buildGame() {
    this.map = new Map(20); // 20x20 map
    this.market = new Market(100000, 100000); // Initial prices for gas and copper
    this.leadersManager = new LeadersManager(this.map, this.market);
    this.resourceManager = new ResourceManager();
    this.disasterSystem = new DisasterSystem(0.5, this.map, this.resourceManager);
    this.productionSystem = new ProductionSystem(this.map, this.resourceManager, this.leadersManager);

    return new Game(
      this.map, 
      this.market, 
      this.leadersManager,
      this.resourceManager, 
      this.disasterSystem,
      this.productionSystem
    );
  }

  /**
   * Initialize or get current game
   */
  initGame() {
    if (!this.gameInstance) {
      this.gameInstance = this.buildGame();
      
      // Start game loop
      let tickCount = 0;
      this.gameInterval = setInterval(() => {
        if (this.gameInstance && this.gameInstance.gameActive) {
          this.gameInstance.tick();
          tickCount++;
          
          // Log every 10 ticks
          if (tickCount % 10 === 0) {
            console.log(this.gameInstance.getGameState());
          }
        }
      }, 1000); // 1 tick per second
    }
    
    return this.gameInstance;
  }

  disposeGame() {
    if (this.gameInterval) {
      clearInterval(this.gameInterval);
      this.gameInterval = null;
    }
    this.gameInstance = null;
  }
}

module.exports = GameManager;