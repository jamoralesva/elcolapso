

class Map {
  constructor(mapSize = 10) {
    this.mapSize = mapSize;
    // Initialize 
    this.grid = this.generateGrid();
  }

  /**
   * Generates procedural map with clustered resources
   */
  generateGrid() {
    const grid = [];
    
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
        
        grid.push(cell);
      }
    }
    
    return grid;
  }

  getCell(x, y) {
    return this.grid.find(c => c.coordinates.x === x && c.coordinates.y === y);
  }

  getRandomCell() {
    return this.grid[Math.floor(Math.random() * this.grid.length)];
  }

  setCellBuilding(x, y, building) {
    const cell = this.getCell(x, y);
    if (cell) {
        if (cell.buildings.length < cell.maxBuildings) {
            cell.buildings = building;
        } else {
            throw new Error('Cell is full');
        }
    } else {
        throw new Error('Cell not found');
    }
  }

  /**
   * Update copper conductivity for adjacent buildings
   */
  updateConductivity() {
    // Reset conductivity
    this.grid.forEach(cell => {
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
}

module.exports = Map;