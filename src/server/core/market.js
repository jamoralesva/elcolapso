
class Market {
  constructor(initialGas, initialCopper) {
    this.state = {
      gas: { price: 1.0, stock: initialGas },
      copper: { price: 1.0, stock: initialCopper },
      chips: { price: 2.0, stock: 0 },
      energon: { price: 1.5, stock: 0 },
      regueton: { price: 3.0, stock: 0 },
      bombs: { price: 5.0, stock: 0 }
    };
  }

  getMarketState() {
    return this.state;
  }

  /**
   * Update market prices using AMM formula
   */
  update() {
    // Simple AMM: price adjusts based on supply/demand
    const resources = ['gas', 'copper', 'chips', 'energon', 'regueton', 'bombs'];
    
    for (const resource of resources) {
      const market = this.state[resource];
      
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
  
}

module.exports = Market;