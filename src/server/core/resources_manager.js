
class ResourcesManager {
  constructor() {
    this.globalGas = 10000;
    this.globalCopper = 10000;
    this.globalPopulation = 1000;
    this.globalBots = 0;
  }

  getAll() {
    return {
        gas: Math.round(this.globalGas * 100) / 100,
        copper: Math.round(this.globalCopper * 100) / 100,
        population: Math.round(this.globalPopulation),
        bots: Math.round(this.globalBots),
    };
  }

  getGlobalPopulation() {
    return this.globalPopulation;
  }

  getGlobalGas() {
    return this.globalGas;
  }

  getGlobalCopper() {
    return this.globalCopper;
  }

  getGlobalBots() {
    return this.globalBots;
  }

  addGas(amount) {
    this.globalGas += amount;
  }

  addCopper(amount) {
    this.globalCopper += amount;
  }

  addPopulation(amount) {
    this.globalPopulation = Math.max(0, this.globalPopulation + amount);
  }

  addBots(amount) {
    this.globalBots += amount;
  }

  burnGas(amount) {
    this.globalGas = Math.max(0, this.globalGas - amount);
  }

  useCopper(amount) {
    this.globalCopper = Math.max(0, this.globalCopper - amount);
  }

  killPopulation(amount) {
    this.globalPopulation = Math.max(0, this.globalPopulation - amount);
  }

  getGasRatio() { 
    return Math.max(0, 1 - this.globalGas / 10000);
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
}

module.exports = ResourcesManager;