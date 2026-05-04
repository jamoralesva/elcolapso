/**
 * Game Logic for Colapso
 * Manages game state, updates, market, and disaster system
 */

class Game {
  constructor(mapSize = 10, numPlayers = 2) {
    this.mapSize = mapSize;
    this.numPlayers = numPlayers;
    this.currentTick = 0;
    this.tickRate = 1000; // 1 second per tick
    this.gameActive = true;
    
    // Global state
    this.globalGas = 10000;
    this.globalCopper = 10000;
    this.globalPopulation = 1000;
    this.globalBots = 0;
    this.averageTechLevel = 1;
    
    // Market (AMM)
    this.market = {
      gas: { price: 1.0, stock: this.globalGas },
      copper: { price: 1.0, stock: this.globalCopper },
      chips: { price: 2.0, stock: 0 },
      energon: { price: 1.5, stock: 0 },
      regueton: { price: 3.0, stock: 0 },
      bombs: { price: 5.0, stock: 0 }
    };
    
    // Disaster system
    this.poissonLambda = 0.5; // Disasters per tick
    this.disasterSeverityDist = [0.15, 0.3, 0.35, 0.15, 0.05]; // Levels 1-5
    
    // Initialize map
    this.map = this.generateMap();
    
    // Initialize leaders/players
    this.leaders = this.initializePlayers(numPlayers);
    
    // Metrics
    this.metrics = {
      popDeaths: 0,
      popBirths: 0,
      disasterCount: 0,
      reguettonHits: 0
    };
  }
  
  /**
   * Generates procedural map with clustered resources
   */
  generateMap() {
    const map = [];
    
    // Seed initial resource clusters
    const gasCluster = {
      x: Math.floor(Math.random() * this.mapSize),
      y: Math.floor(Math.random() * this.mapSize)
    };
    const copperCluster = {
      x: Math.floor(Math.random() * this.mapSize),
      y: Math.floor(Math.random() * this.mapSize)
    };
    
    for (let x = 0; x < this.mapSize; x++) {
      for (let y = 0; y < this.mapSize; y++) {
        const cell = {
          id: `${x}-${y}`,
          coordinates: { x, y },
          resource: null,
          conductivityActive: false,
          buildings: [],
          maxBuildings: 2
        };
        
        // Calculate distances to clusters
        const distToGas = Math.sqrt(
          Math.pow(x - gasCluster.x, 2) + Math.pow(y - gasCluster.y, 2)
        );
        const distToCopper = Math.sqrt(
          Math.pow(x - copperCluster.x, 2) + Math.pow(y - copperCluster.y, 2)
        );
        
        // Assign resources (with repulsion)
        const gasProb = Math.max(0, 0.4 - distToGas * 0.05);
        const copperProb = Math.max(0, 0.4 - distToCopper * 0.05);
        
        if (Math.random() < gasProb && Math.random() > 0.5) {
          cell.resource = {
            type: 'GAS',
            volume: 500 + Math.random() * 1000,
            difficulty: 0.2 + Math.random() * 0.3
          };
        } else if (Math.random() < copperProb) {
          cell.resource = {
            type: 'COPPER',
            volume: 300 + Math.random() * 500,
            difficulty: 0.3 + Math.random() * 0.4
          };
        }
        
        map.push(cell);
      }
    }
    
    return map;
  }
  
  getCell(x, y) {
    return this.map.find(c => c.coordinates.x === x && c.coordinates.y === y);
  }
  
  /**
   * Initialize players with starting resources
   */
  initializePlayers(count) {
    const leaders = [];
    for (let i = 0; i < count; i++) {
      leaders.push({
        id: `player_${i}`,
        name: `Leader ${i + 1}`,
        money: 5000,
        techLevel: 1,
        inventory: {
          gas: 100,
          copper: 50,
          chips: 10,
          energon: 200,
          regueton: 0,
          bombs: 0,
          bots: 0
        },
        buildings: [],
        researchProgress: 0,
        researching: false,
        color: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A'][i % 4]
      });
    }
    return leaders;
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
    this.processProduction();
    
    // 3. Update conductivity bonus for copper
    this.updateConductivity();
    
    // 4. Apply market forces
    this.updateMarket();
    
    // 5. Process disasters
    this.processDisasters();
    
    // 6. Check for collapse conditions
    this.checkCollapseConditions();
    
    return this.getGameState();
  }
  
  /**
   * Update global population based on game dynamics
   */
  updatePopulation() {
    const totalRegueton = this.leaders.reduce((sum, l) => sum + l.inventory.regueton, 0);
    const totalBuildings = this.leaders.reduce((sum, l) => sum + l.buildings.length, 0);
    const totalTechLevel = this.leaders.reduce((sum, l) => sum + l.techLevel, 0);
    
    this.averageTechLevel = totalTechLevel / this.numPlayers;
    
    // Birth rate increases with regueton hits
    const hitMultiplier = Math.pow(1.1, Math.min(totalRegueton, 20)); // Cap at 20
    const birthRate = 1 + (hitMultiplier - 1) * 0.5 - this.averageTechLevel * 0.1;
    
    // Death rate depends on gas consumption and buildings
    const gasRatio = Math.max(0, 1 - this.globalGas / 10000);
    const deathRate = 0.1 + gasRatio * 0.2 + totalBuildings * 0.01;
    
    const births = Math.floor(this.globalPopulation * birthRate * 0.01);
    const deaths = Math.floor(this.globalPopulation * deathRate * 0.01);
    
    this.globalPopulation = Math.max(0, this.globalPopulation + births - deaths);
    this.metrics.popBirths = births;
    this.metrics.popDeaths = deaths;
  }
  
  /**
   * Process production from all buildings
   */
  processProduction() {
    for (const leader of this.leaders) {
      for (const building of leader.buildings) {
        const cell = this.getCell(building.coordinates.x, building.coordinates.y);
        if (!cell) continue;
        
        let production = 0;
        let resourceType = null;
        let cost = 0;
        
        // Calculate base production
        const baseProduction = 10 + leader.techLevel * 5;
        const difficulty = cell.resource?.difficulty || 0.5;
        const actualProduction = baseProduction * (1 - difficulty);
        
        // Efficiency bonus for copper conductivity
        let bonus = 1;
        if (cell.conductivityActive && building.type === 'FACTORY_CHIPS') {
          bonus = 1.15;
        }
        
        production = actualProduction * bonus;
        
        // Process by building type
        if (building.type === 'EXTRACTOR_GAS' && cell.resource?.type === 'GAS') {
          leader.inventory.gas += production;
          this.globalGas -= Math.min(production, this.globalGas);
        } else if (building.type === 'EXTRACTOR_COPPER' && cell.resource?.type === 'COPPER') {
          leader.inventory.copper += production;
          this.globalCopper -= Math.min(production, this.globalCopper);
        } else if (building.type === 'FACTORY_CHIPS') {
          // Requires energon
          const chipProduction = production * 0.8;
          const energonCost = chipProduction * 0.5;
          
          if (leader.inventory.energon >= energonCost) {
            leader.inventory.chips += chipProduction;
            leader.inventory.energon -= energonCost;
          }
        } else if (building.type === 'FACTORY_ENERGON') {
          // Requires copper and energon
          const energonProduction = production * 0.6;
          const copperCost = energonProduction * 0.3;
          
          if (leader.inventory.copper >= copperCost) {
            leader.inventory.energon += energonProduction;
            leader.inventory.copper -= copperCost;
          }
        } else if (building.type === 'FACTORY_REGUETON') {
          // Produces regueton (hits)
          const reguProduction = production * 0.4;
          leader.inventory.regueton += reguProduction;
          this.metrics.reguettonHits += reguProduction;
        } else if (building.type === 'FACTORY_BOMBS') {
          // Requires energon and people
          const bombProduction = production * 0.3;
          const energonCost = bombProduction * 0.8;
          
          if (leader.inventory.energon >= energonCost) {
            leader.inventory.bombs += bombProduction;
            leader.inventory.energon -= energonCost;
          }
        } else if (building.type === 'FACTORY_BOTS') {
          // Requires energon
          const botProduction = production * 0.5;
          const energonCost = botProduction * 1.2;
          
          if (leader.inventory.energon >= energonCost) {
            leader.inventory.bots += botProduction;
            leader.inventory.energon -= energonCost;
            this.globalBots += botProduction;
          }
        }
      }
    }
  }
  
  /**
   * Update copper conductivity for adjacent buildings
   */
  updateConductivity() {
    // Reset conductivity
    this.map.forEach(cell => {
      cell.conductivityActive = false;
    });
    
    // Check each cell for copper extractors
    for (let x = 0; x < this.mapSize; x++) {
      for (let y = 0; y < this.mapSize; y++) {
        const cell = this.getCell(x, y);
        if (!cell || cell.resource?.type !== 'COPPER') continue;
        
        // Check if there's an extractor here
        const hasExtractor = cell.buildings.some(b => b.type === 'EXTRACTOR_COPPER');
        if (hasExtractor) {
          // Activate conductivity in adjacent cells
          const neighbors = [
            this.getCell(x - 1, y),
            this.getCell(x + 1, y),
            this.getCell(x, y - 1),
            this.getCell(x, y + 1)
          ];
          
          neighbors.forEach(neighbor => {
            if (neighbor) neighbor.conductivityActive = true;
          });
        }
      }
    }
  }
  
  /**
   * Update market prices using AMM formula
   */
  updateMarket() {
    // Simple AMM: price adjusts based on supply/demand
    const resources = ['gas', 'copper', 'chips', 'energon', 'regueton', 'bombs'];
    
    for (const resource of resources) {
      const market = this.market[resource];
      
      // Calculate total sold and bought this tick
      let totalSold = 0;
      let totalBought = 0;
      
      // Simulate trading activity
      totalSold = Math.random() * 100;
      totalBought = Math.random() * 80;
      
      // AMM formula
      const netFlow = totalSold - totalBought;
      const priceAdjustment = (netFlow / Math.max(market.stock, 1)) * 0.1;
      market.price = Math.max(0.1, market.price * (1 + priceAdjustment));
    }
  }
  
  /**
   * Process natural disasters using Poisson distribution
   */
  processDisasters() {
    // Poisson sample for number of disasters
    const disasterCount = this.poissonSample(this.poissonLambda);
    this.metrics.disasterCount = disasterCount;
    
    for (let i = 0; i < disasterCount; i++) {
      // Random cell
      const randomCell = this.map[Math.floor(Math.random() * this.map.length)];
      
      // Random severity (weighted by distribution)
      const severity = this.sampleSeverity();
      
      // Apply damage
      const damageAmount = severity * 20;
      
      for (const building of randomCell.buildings) {
        building.health = Math.max(0, building.health - damageAmount);
      }
      
      // Remove dead buildings
      randomCell.buildings = randomCell.buildings.filter(b => b.health > 0);
      
      // Population loss
      const popLoss = Math.floor(severity * 50);
      this.globalPopulation = Math.max(0, this.globalPopulation - popLoss);
    }
  }
  
  /**
   * Poisson random sample
   */
  poissonSample(lambda) {
    let L = Math.exp(-lambda);
    let p = 1;
    let k = 0;
    
    do {
      k++;
      p *= Math.random();
    } while (p > L);
    
    return k - 1;
  }
  
  /**
   * Sample disaster severity from weighted distribution
   */
  sampleSeverity() {
    const rand = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < this.disasterSeverityDist.length; i++) {
      cumulative += this.disasterSeverityDist[i];
      if (rand < cumulative) {
        return i + 1;
      }
    }
    
    return 5;
  }
  
  /**
   * Check for collapse conditions
   */
  checkCollapseConditions() {
    const gasRatio = this.globalGas / 10000;
    const copperRatio = this.globalCopper / 10000;
    const botRatio = this.globalBots / Math.max(this.globalPopulation, 1);
    
    // Collapse conditions
    if (gasRatio < 0.05 || copperRatio < 0.05 || botRatio >= 5) {
      this.gameActive = false;
      return {
        collapsed: true,
        reason: gasRatio < 0.05 ? 'GAS_DEPLETED' : 
                copperRatio < 0.05 ? 'COPPER_DEPLETED' : 'BOT_PARITY'
      };
    }
    
    // Alert conditions
    const alerts = [];
    if (gasRatio < 0.5) alerts.push('LOW_GAS');
    if (copperRatio < 0.5) alerts.push('LOW_COPPER');
    if (botRatio >= 1) alerts.push('BOT_ALERT');
    
    return { collapsed: false, alerts };
  }
  
  /**
   * Player action: Build a structure
   */
  buildStructure(playerId, buildingType, x, y) {
    const leader = this.leaders.find(l => l.id === playerId);
    const cell = this.getCell(x, y);
    
    if (!leader || !cell) return { success: false, error: 'Invalid parameters' };
    if (cell.buildings.length >= cell.maxBuildings) {
      return { success: false, error: 'Cell is full' };
    }
    
    // Cost based on market price
    const costs = {
      EXTRACTOR_GAS: this.market.gas.price * 500,
      EXTRACTOR_COPPER: this.market.copper.price * 500,
      FACTORY_CHIPS: this.market.chips.price * 600,
      FACTORY_ENERGON: this.market.energon.price * 600,
      FACTORY_REGUETON: this.market.regueton.price * 400,
      FACTORY_BOMBS: this.market.bombs.price * 800,
      FACTORY_BOTS: 1000
    };
    
    const cost = costs[buildingType] || 1000;
    
    if (leader.money < cost) {
      return { success: false, error: 'Insufficient money' };
    }
    
    leader.money -= cost;
    cell.buildings.push({
      type: buildingType,
      ownerId: playerId,
      health: 100,
      coordinates: { x, y }
    });
    
    return { success: true };
  }
  
  /**
   * Player action: Research technology
   */
  research(playerId) {
    const leader = this.leaders.find(l => l.id === playerId);
    if (!leader || leader.techLevel >= 5) return { success: false };
    
    const cost = 1000 * Math.pow(2, leader.techLevel - 1);
    
    if (leader.money < cost) {
      return { success: false, error: 'Insufficient money' };
    }
    
    leader.money -= cost;
    leader.techLevel += 1;
    
    return { success: true, newLevel: leader.techLevel };
  }
  
  /**
   * Player action: Sell resources
   */
  sellResource(playerId, resourceType, amount) {
    const leader = this.leaders.find(l => l.id === playerId);
    if (!leader) return { success: false };
    
    if (leader.inventory[resourceType] < amount) {
      return { success: false, error: 'Insufficient inventory' };
    }
    
    const price = this.market[resourceType].price;
    const revenue = amount * price;
    
    leader.inventory[resourceType] -= amount;
    leader.money += revenue;
    
    return { success: true, revenue };
  }
  
  /**
   * Get current game state
   */
  getGameState() {
    return {
      tick: this.currentTick,
      gameActive: this.gameActive,
      global: {
        gas: Math.round(this.globalGas * 100) / 100,
        copper: Math.round(this.globalCopper * 100) / 100,
        population: Math.round(this.globalPopulation),
        bots: Math.round(this.globalBots),
        avgTechLevel: Math.round(this.averageTechLevel * 100) / 100
      },
      market: this.market,
      leaders: this.leaders.map(l => ({
        id: l.id,
        name: l.name,
        money: Math.round(l.money * 100) / 100,
        techLevel: l.techLevel,
        inventory: l.inventory,
        buildingCount: l.buildings.length,
        color: l.color
      })),
      metrics: this.metrics,
      alerts: this.checkCollapseConditions()
    };
  }
}

module.exports = Game;
