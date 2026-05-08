class LeadersManager {
    constructor(map, market, count = 2, ) {
        // Initialize leaders/players
        this.leaders = this.initializePlayers(count);
        this.market = market;
        this.map = map;
    }

    addLeader(leader) {
        this.leaders.push(leader);
    }

    getAll(){
        return this.leaders.map(l => ({
        id: l.id,
        name: l.name,
        money: Math.round(l.money * 100) / 100,
        techLevel: l.techLevel,
        inventory: l.inventory,
        buildingCount: l.buildings.length,
        color: l.color
      }))
    }

    getLeaders() {
        return this.leaders;
    }

    /* No estoy seguro si esta logica debe ir en esta clase o en Game, pero la dejo aqui por ahora */
    getTotalRegueton() {
        return this.leaders.reduce((sum, l) => sum + l.inventory.regueton, 0);
    }

    getTotalBuildings() {
        return this.leaders.reduce((sum, l) => sum + l.buildings.length, 0);
    }

    getAverageTechLevel() {
        const totalTechLevel = this.leaders.reduce((sum, l) => sum + l.techLevel, 0);
        return totalTechLevel / this.leaders.length;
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
     * Player action: Build a structure
     */
    buildStructure(playerId, buildingType, x, y) {
        const leader = this.leaders.find(l => l.id === playerId);
        const cell = this.map.getCell(x, y);
        
        if (!leader || !cell) return { success: false, error: 'Invalid parameters' };
        if (cell.buildings.length >= cell.maxBuildings) {
        return { success: false, error: 'Cell is full' };
        }
        
        // Cost based on market price
        const costs = {
        EXTRACTOR_GAS: this.market.state.gas.price * 500,
        EXTRACTOR_COPPER: this.market.state.copper.price * 500,
        FACTORY_CHIPS: this.market.state.chips.price * 600,
        FACTORY_ENERGON: this.market.state.energon.price * 600,
        FACTORY_REGUETON: this.market.state.regueton.price * 400,
        FACTORY_BOMBS: this.market.state.bombs.price * 800,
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
}

module.exports = LeadersManager;