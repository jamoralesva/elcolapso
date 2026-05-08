

class DisasterSystem {
    constructor(poissonLambda = 0.5, map, resourcesManager) {
        this.map = map;
        this.resourcesManager = resourcesManager;
        this.poissonLambda = poissonLambda; // Average disasters per tick
        this.disasterSeverityDist = [0.15, 0.3, 0.35, 0.15, 0.05]; // Levels 1-5
    }

    /**
     * Process natural disasters using Poisson distribution
    */
    processDisasters() {
        // Poisson sample for number of disasters
        const disasterCount = this.poissonSample(this.poissonLambda);
        
        for (let i = 0; i < disasterCount; i++) {
            // Random cell
            const randomCell = this.map.getRandomCell();
            
            // Random severity (weighted by distribution)
            const severity = this.sampleSeverity();
            
            // Apply damage
            const damageAmount = severity * 20;
            
            for (const building of randomCell.buildings) {
                building.health = Math.max(0, building.health - damageAmount);
            }
            
            // Remove dead buildings
            this.map.setCellBuilding(
                randomCell.coordinates.x, 
                randomCell.coordinates.y, 
                randomCell.buildings.filter(b => b.health > 0)
            );
            
            // Population loss
            const popLoss = Math.floor(severity * 50);
            this.resourcesManager.killPopulation(popLoss);
        }
        return disasterCount;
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
}

module.exports = DisasterSystem;