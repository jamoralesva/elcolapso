/**
 * Game Logic for Colapso
 * Manages game state, updates, market, and disaster system
 */

class Game {
  constructor(
    map, 
    market, 
    leadersManager,
    resourceManager, 
    disasterSystem,
    productionSystem
  ) {

    this.currentTick = 0;
    this.tickRate = 1000; // 1 second per tick
    this.gameActive = true;
    
    // Global state
    this.map = map;
    this.market = market;
    this.resourceManager = resourceManager;
    this.leadersManager = leadersManager;
    this.disasterSystem = disasterSystem;
    this.productionSystem = productionSystem;

    // Metrics
    this.metrics = {
      popDeaths: 0,
      popBirths: 0,
      disasterCount: 0,
      reguettonHits: 0
    };
  }
  
  /**
   * Main game loop tick
   */
  tick() {
    this.currentTick++;
    
    // Reset metrics
    this.metrics = {
      popDeaths: 0,
      popBirths: 0,
      disasterCount: 0,
      reguettonHits: 0
    };
    
    // 1. Update population (births - deaths)
    this.updatePopulation();
    
    // 2. Process building production
    this.metrics.reguettonHits = this.productionSystem.processProduction();
    
    // 3. Update conductivity bonus for copper
    this.map.updateConductivity();
    
    // 4. Apply market forces
    this.market.update();
    
    // 5. Process disasters
    this.metrics.disasterCount = this.disasterSystem.processDisasters();
    
    // 6. Check for collapse conditions
    this.resourceManager.checkCollapseConditions();
    
    return this.getGameState();
  }
  
  /**
   * Update global population based on game dynamics
   */
  updatePopulation() {
    const totalRegueton = this.leadersManager.getTotalRegueton();
    const totalBuildings = this.leadersManager.getTotalBuildings();

    const averageTechLevel = this.leadersManager.getAverageTechLevel();
    
    // Birth rate increases with regueton hits
    const hitMultiplier = Math.pow(1.1, Math.min(totalRegueton, 20)); // Cap at 20
    const birthRate = 1 + (hitMultiplier - 1) * 0.5 - averageTechLevel * 0.1;
    
    // Death rate depends on gas consumption and buildings
    const gasRatio = this.resourceManager.getGasRatio();
    const deathRate = 0.1 + gasRatio * 0.2 + totalBuildings * 0.01;

    const globalPopulation = this.resourceManager.getGlobalPopulation();
    
    const births = Math.floor(globalPopulation * birthRate * 0.01);
    const deaths = Math.floor(globalPopulation * deathRate * 0.01);

    this.resourceManager.addPopulation(births - deaths);
    
    this.metrics.popBirths = births;
    this.metrics.popDeaths = deaths;
  }

  getMap() {
    return this.map.getGrid();
  }
  /**
   * Get current game state
   */
  getGameState() {
    return {
      tick: this.currentTick,
      gameActive: this.gameActive,
      global: this.resourceManager.getAll(), // TODO: agregar avgtechlevel
      market: this.market.getMarketState(),
      leaders: this.leadersManager.getAll(),
      metrics: this.metrics,
      alerts: this.resourceManager.checkCollapseConditions()
    };
  }
}

module.exports = Game;
