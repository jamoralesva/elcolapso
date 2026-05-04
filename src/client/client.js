/**
 * Colapso Game Client
 * Handles UI, state management, and communication with server
 */

class CollapsoClient {
  constructor() {
    this.currentPlayerId = 'player_0'; // Default to first player
    this.selectedCell = null;
    this.gameState = null;
    this.mapData = null;
    this.updateInterval = null;
    this.collapsed = false;

    this.initEventListeners();
    this.startGame();
  }

  /**
   * Initialize event listeners
   */
  initEventListeners() {
    document.getElementById('btn-research').addEventListener('click', () => this.research());
    document.getElementById('btn-restart').addEventListener('click', () => this.restartGame());
  }

  /**
   * Start the game
   */
  async startGame() {
    try {
      const response = await fetch('/api/game/start', { method: 'POST' });
      const data = await response.json();
      console.log('Game started:', data);

      // Start polling for updates
      this.startUpdates();
    } catch (error) {
      console.error('Error starting game:', error);
    }
  }

  /**
   * Start polling for game updates
   */
  startUpdates() {
    this.updateInterval = setInterval(async () => {
      try {
        const stateResponse = await fetch('/api/game/state');
        const state = await stateResponse.json();
        this.gameState = state;

        const mapResponse = await fetch('/api/game/map');
        this.mapData = await mapResponse.json();

        this.render();

        // Check for collapse
        if (!state.gameActive && !this.collapsed) {
          this.showCollapse(state.alerts);
        }
      } catch (error) {
        console.error('Error updating game:', error);
      }
    }, 200); // Update every 200ms
  }

  /**
   * Render the game UI
   */
  render() {
    this.renderMap();
    this.renderGameState();
  }

  /**
   * Render the game map
   */
  renderMap() {
    if (!this.mapData) return;

    const mapContainer = document.getElementById('map');
    mapContainer.innerHTML = '';

    const mapSize = Math.sqrt(this.mapData.length);

    for (let y = 0; y < mapSize; y++) {
      const row = document.createElement('div');
      row.className = 'map-row';

      for (let x = 0; x < mapSize; x++) {
        const cellIndex = y * mapSize + x;
        const cellData = this.mapData[cellIndex];

        const cellEl = document.createElement('div');
        cellEl.className = 'cell';
        cellEl.title = `(${x}, ${y})`;

        // Add resource indicators
        if (cellData.resource) {
          if (cellData.resource.type === 'GAS') {
            cellEl.classList.add('has-gas');
          } else if (cellData.resource.type === 'COPPER') {
            cellEl.classList.add('has-copper');
          }
        }

        // Add building indicators
        if (cellData.buildings.length > 0) {
          cellEl.classList.add('has-building');
          const buildingEl = document.createElement('span');
          buildingEl.className = 'cell-building';
          buildingEl.textContent = cellData.buildingCount;

          if (cellData.buildings[0].ownerId === 'player_0') {
            buildingEl.classList.add('building-p1');
          } else if (cellData.buildings[0].ownerId === 'player_1') {
            buildingEl.classList.add('building-p2');
          }

          cellEl.appendChild(buildingEl);
        }

        // Conductivity indicator
        if (cellData.conductivityActive) {
          cellEl.style.borderColor = '#00ffff';
          cellEl.style.boxShadow = '0 0 5px #00ffff';
        }

        // Selection
        if (
          this.selectedCell &&
          this.selectedCell.x === x &&
          this.selectedCell.y === y
        ) {
          cellEl.classList.add('selected');
        }

        cellEl.addEventListener('click', () => this.selectCell(x, y, cellData));

        row.appendChild(cellEl);
      }

      mapContainer.appendChild(row);
    }
  }

  /**
   * Select a cell and show building menu
   */
  selectCell(x, y, cellData) {
    this.selectedCell = { x, y, data: cellData };

    // Check if can build
    if (cellData.buildingCount >= 2) {
      alert('❌ Esta celda ya tiene el máximo de edificios');
      return;
    }

    this.showBuildingMenu(x, y);
  }

  /**
   * Show building menu for a cell
   */
  showBuildingMenu(x, y) {
    const buildings = [
      { type: 'EXTRACTOR_GAS', name: '🏭 Planta Gas', needsResource: 'GAS' },
      { type: 'EXTRACTOR_COPPER', name: '🏭 Planta Cobre', needsResource: 'COPPER' },
      { type: 'FACTORY_CHIPS', name: '⚙️ Fábrica Chips' },
      { type: 'FACTORY_ENERGON', name: '⚡ Fábrica Energón' },
      { type: 'FACTORY_REGUETON', name: '🎵 Fábrica Reguetón' },
      { type: 'FACTORY_BOMBS', name: '💣 Fábrica Bombas' },
      { type: 'FACTORY_BOTS', name: '🤖 Fábrica Bots' }
    ];

    const selectedResource = this.selectedCell.data.resource?.type;
    const validBuildings = buildings.filter(
      b => !b.needsResource || b.needsResource === selectedResource
    );

    const menu = prompt(
      `Selecciona edificio para (${x}, ${y}):\n` +
      validBuildings.map((b, i) => `${i + 1}. ${b.name}`).join('\n'),
      '1'
    );

    if (menu !== null && menu !== '') {
      const idx = parseInt(menu) - 1;
      if (idx >= 0 && idx < validBuildings.length) {
        this.buildStructure(validBuildings[idx].type, x, y);
      }
    }
  }

  /**
   * Build a structure
   */
  async buildStructure(buildingType, x, y) {
    try {
      const response = await fetch('/api/game/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: this.currentPlayerId,
          buildingType,
          x,
          y
        })
      });

      const data = await response.json();

      if (data.success) {
        console.log(`✅ Edificio ${buildingType} construido en (${x}, ${y})`);
        this.gameState = data.state;
      } else {
        alert(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error building structure:', error);
      alert('❌ Error al construir');
    }
  }

  /**
   * Research technology
   */
  async research() {
    try {
      const response = await fetch('/api/game/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: this.currentPlayerId })
      });

      const data = await response.json();

      if (data.success) {
        console.log(`✅ Investigación completada. Nivel: ${data.newLevel}`);
        this.gameState = data.state;
      } else {
        alert(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error researching:', error);
      alert('❌ Error en investigación');
    }
  }

  /**
   * Restart game
   */
  async restartGame() {
    if (confirm('¿Reiniciar el juego?')) {
      this.collapsed = false;
      await this.startGame();
    }
  }

  /**
   * Render game state (UI updates)
   */
  renderGameState() {
    if (!this.gameState) return;

    const state = this.gameState;

    // Update tick
    document.getElementById('tick').textContent = state.tick;

    // Update global stats
    document.getElementById('global-gas').textContent = state.global.gas.toFixed(0);
    document.getElementById('global-copper').textContent = state.global.copper.toFixed(0);
    document.getElementById('global-pop').textContent = state.global.population;
    document.getElementById('global-bots').textContent = Math.round(state.global.bots);
    document.getElementById('global-tech').textContent = state.global.avgTechLevel.toFixed(2);

    // Update current player info
    const currentPlayer = state.leaders.find(l => l.id === this.currentPlayerId);
    if (currentPlayer) {
      document.getElementById('player-money').textContent = currentPlayer.money.toFixed(0);
      document.getElementById('player-tech').textContent = currentPlayer.techLevel;

      document.getElementById('inv-gas').textContent = currentPlayer.inventory.gas.toFixed(0);
      document.getElementById('inv-copper').textContent = currentPlayer.inventory.copper.toFixed(0);
      document.getElementById('inv-chips').textContent = currentPlayer.inventory.chips.toFixed(0);
      document.getElementById('inv-energon').textContent = currentPlayer.inventory.energon.toFixed(0);
      document.getElementById('inv-regueton').textContent = currentPlayer.inventory.regueton.toFixed(1);
      document.getElementById('inv-bombs').textContent = currentPlayer.inventory.bombs.toFixed(1);
      document.getElementById('inv-bots').textContent = currentPlayer.inventory.bots.toFixed(1);
    }

    // Update market prices
    document.getElementById('price-gas').textContent = state.market.gas.price.toFixed(2);
    document.getElementById('price-copper').textContent = state.market.copper.price.toFixed(2);
    document.getElementById('price-chips').textContent = state.market.chips.price.toFixed(2);
    document.getElementById('price-energon').textContent = state.market.energon.price.toFixed(2);

    // Update alerts
    this.renderAlerts(state.alerts);
  }

  /**
   * Render alerts
   */
  renderAlerts(alerts) {
    const container = document.getElementById('alerts-container');
    container.innerHTML = '';

    if (alerts.alerts && alerts.alerts.length > 0) {
      alerts.alerts.forEach(alert => {
        const alertEl = document.createElement('div');
        alertEl.className = 'alert warning';

        const alertText = {
          LOW_GAS: '⚠️ Gas bajo (50%)',
          LOW_COPPER: '⚠️ Cobre bajo (50%)',
          BOT_ALERT: '⚠️ Paridad Bots/Humanos (1:1)'
        };

        alertEl.textContent = alertText[alert] || alert;
        container.appendChild(alertEl);
      });
    } else {
      const normalEl = document.createElement('div');
      normalEl.className = 'alert';
      normalEl.style.background = '#003300';
      normalEl.style.borderColor = '#00ff00';
      normalEl.style.color = '#00ff00';
      normalEl.textContent = '✅ Situación normal';
      container.appendChild(normalEl);
    }
  }

  /**
   * Show collapse screen
   */
  showCollapse(alerts) {
    this.collapsed = true;

    const reasonMap = {
      GAS_DEPLETED: '❌ GAS AGOTADO',
      COPPER_DEPLETED: '❌ COBRE AGOTADO',
      BOT_PARITY: '❌ PARIDAD DE BOTS ALCANZADA'
    };

    const reason = reasonMap[alerts.reason] || '❌ COLAPSO';

    const collapsedContainer = document.getElementById('collapsed-container');
    collapsedContainer.innerHTML = `
      <div class="collapsed-state">
        <div>
          <h1>${reason}</h1>
          <h2>═══════════════════════</h2>
          <p>El juego ha colapsado</p>
          <p style="margin-top: 20px; font-size: 24px;">Puntuación Final:</p>
          <p id="final-score" style="font-size: 32px; margin-top: 10px;"></p>
          <button class="button" style="margin-top: 30px; font-size: 16px; padding: 10px 20px;" onclick="location.reload()">
            Jugar de Nuevo
          </button>
        </div>
      </div>
    `;

    // Calculate final scores
    if (this.gameState) {
      const scoresHtml = this.gameState.leaders
        .map(l => `${l.name}: $${l.money.toFixed(0)}`)
        .join(' | ');
      document.getElementById('final-score').textContent = scoresHtml;
    }

    clearInterval(this.updateInterval);
  }
}

/**
 * Initialize game when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
  window.game = new CollapsoClient();
});
