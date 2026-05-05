class ProductionSystem {
    constructor(map, resourcesManager, leadersManager) {
        this.map = map;
        this.resourcesManager = resourcesManager;
        this.leadersManager = leadersManager;
        this.reguettonHits = 0;
    }
    
    /**
  * Process production from all buildings
  */
  processProduction() {
        // this.reguettonHits = 0;
        for (const leader of this.leadersManager.getLeaders()) {
            for (const building of leader.buildings) {
                const cell = this.map.getCell(building.coordinates.x, building.coordinates.y);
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
                this.resourcesManager.burnGas(Math.min(production, this.resourcesManager.getGlobalGas()));
                } else if (building.type === 'EXTRACTOR_COPPER' && cell.resource?.type === 'COPPER') {
                leader.inventory.copper += production;
                this.resourcesManager.useCopper(Math.min(production, this.resourcesManager.getGlobalCopper()));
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
                this.reguettonHits += reguProduction;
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
                    this.resourcesManager.addBots(botProduction);
                }
                }
            }
        }
    return this.reguettonHits;
  }
}

module.exports = ProductionSystem;