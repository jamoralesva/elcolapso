# 📘 Documentación Técnica - Colapso

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────┐
│                   Cliente (HTML5)                    │
│  ┌────────────────┬──────────────┬──────────────┐   │
│  │ Mapa           │ Panel Stats  │ Controles    │   │
│  └────────────────┴──────────────┴──────────────┘   │
│  client.js: Interfaz & Lógica del cliente           │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP/JSON
                       ↓
┌─────────────────────────────────────────────────────┐
│           Servidor Node.js (Express)                │
│  ┌────────────────────────────────────────────┐     │
│  │         server.js (API Routes)             │     │
│  │  /api/game/state, /api/game/build, etc.    │     │
│  └────────────────────────────────────────────┘     │
│  ┌────────────────────────────────────────────┐     │
│  │         game.js (Game Logic)               │     │
│  │  • Game Loop (ticks)                       │     │
│  │  • Simulación de población                 │     │
│  │  • Sistema de mercado                      │     │
│  │  • Generador de desastres                  │     │
│  │  • Acciones de jugadores                   │     │
│  └────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
```

## Componentes Principales

### 1. **server.js** - Servidor Express

**Responsabilidades:**
- Servir archivos estáticos (HTML, JS)
- Proporcionar API REST para el cliente
- Inicializar y mantener la instancia del juego
- Ejecutar el game loop

**Endpoints principales:**
```
GET  /              → Servir index.html
GET  /api/game/state       → Estado actual del juego
POST /api/game/start       → Iniciar/reiniciar juego
GET  /api/game/map         → Datos del mapa
POST /api/game/build       → Construir estructura
POST /api/game/research    → Investigar tecnología
POST /api/game/sell        → Vender recurso
```

### 2. **game.js** - Lógica del Juego

**Clase principal: `Game`**

```javascript
new Game(mapSize = 10, numPlayers = 2)
```

**Métodos críticos:**

#### `tick()` - Game Loop Principal
Se ejecuta cada segundo. Realiza en orden:
1. `updatePopulation()` - Ajusta población basada en dinámicas
2. `processProduction()` - Ediicios producen recursos
3. `updateConductivity()` - Calcula bono de cobre
4. `updateMarket()` - Ajusta precios
5. `processDisasters()` - Genera eventos Poisson
6. `checkCollapseConditions()` - Verifica fin del juego

#### `generateMap()`
Crea un mapa procedural con:
- Recursos agrupados (clusters)
- Repulsión entre Gas y Cobre
- Dificultad variable por celda

#### `updatePopulation()`
```javascript
Tasa de natalidad = 1 + (HitsBonus - 1) × 0.5 - TecLevel × 0.1
Tasa de mortalidad = 0.1 + GasRatio × 0.2 + NumEdificios × 0.01

Población = Población + (Natalidad - Mortalidad) × Población × 0.01
```

#### `processProduction()`
Para cada edificio del jugador:
- Calcula producción base: `10 + TechLevel × 5`
- Aplica dificultad del recurso
- Aplica bono de conductividad (+15% si hay cobre adyacente)
- Produce/consume recursos según tipo de edificio

#### `updateMarket()` - Algoritmo AMM
```javascript
Precio_nuevo = Precio_anterior × (1 + (Ventas - Compras) / Stock × 0.1)
```

#### `processDisasters()`
Usa distribución de Poisson:
```javascript
Número de desastres = Poisson(λ = 0.5)
Severidad = Distribución [15%, 30%, 35%, 15%, 5%]
Daño = Severidad × 20 puntos de salud
```

### 3. **client.js** - Lógica del Cliente

**Clase principal: `CollapsoClient`**

**Responsabilidades:**
- Renderizar interfaz y mapa
- Manejar eventos del usuario
- Comunicar acciones al servidor
- Actualizar estado en tiempo real

**Métodos principales:**

#### `render()`
Actualiza la UI cada 200ms:
- `renderMap()` - Dibuja mapa con recursos y edificios
- `renderGameState()` - Actualiza estadísticas y precios

#### `selectCell(x, y)`
Permite al jugador seleccionar una celda y mostrar menú de construcción

#### `buildStructure(buildingType, x, y)`
Envía POST a `/api/game/build`

#### `research()`
Envía POST a `/api/game/research`

#### `showCollapse()`
Muestra pantalla de fin de juego

## Estructuras de Datos

### Celda del Mapa (`Cell`)
```javascript
{
  id: "3-5",
  coordinates: { x: 3, y: 5 },
  resource: {
    type: "GAS" | "COPPER" | null,
    volume: 750.5,
    difficulty: 0.35
  },
  conductivityActive: true,
  buildings: [
    {
      type: "EXTRACTOR_GAS",
      ownerId: "player_0",
      health: 95,
      coordinates: { x: 3, y: 5 }
    }
  ]
}
```

### Líder/Jugador (`Leader`)
```javascript
{
  id: "player_0",
  name: "Leader 1",
  money: 5000.50,
  techLevel: 2,
  inventory: {
    gas: 125,
    copper: 50,
    chips: 10,
    energon: 200,
    regueton: 2.5,
    bombs: 1.5,
    bots: 0
  },
  buildings: [
    { type: "EXTRACTOR_GAS", coordinates: { x: 0, y: 0 }, health: 100 },
    { type: "FACTORY_CHIPS", coordinates: { x: 1, y: 1 }, health: 85 }
  ],
  color: "#FF6B6B"
}
```

### Estado Global del Juego
```javascript
{
  tick: 245,
  gameActive: true,
  global: {
    gas: 8500,
    copper: 9200,
    population: 1150,
    bots: 45,
    avgTechLevel: 1.5
  },
  market: {
    gas: { price: 1.05, stock: 8500 },
    copper: { price: 1.12, stock: 9200 },
    chips: { price: 2.15, stock: 500 },
    energon: { price: 1.65, stock: 800 },
    regueton: { price: 3.20, stock: 100 },
    bombs: { price: 4.80, stock: 50 }
  },
  leaders: [...],
  metrics: {
    popDeaths: 25,
    popBirths: 35,
    disasterCount: 1,
    reguettonHits: 2.5
  },
  alerts: {
    collapsed: false,
    alerts: ["LOW_GAS"]
  }
}
```

## Flujo de Datos

### Construcción de Edificio
```
Cliente
  ↓ Click en celda + selecciona tipo
  ↓ POST /api/game/build
Server (server.js)
  ↓ Valida y llamaa game.buildStructure()
Server (game.js)
  ↓ Verifica dinero, espacio disponible
  ↓ Resta dinero, agrega edificio
  ↓ Retorna estado actualizado
Cliente
  ↓ Recibe nuevo estado
  ↓ Re-renderiza mapa
```

### Game Loop (Cada Tick)
```
server.js (setInterval cada 1000ms)
  ↓ Llama game.tick()
game.js
  ↓ updatePopulation()
  ↓ processProduction()
  ↓ updateConductivity()
  ↓ updateMarket()
  ↓ processDisasters()
  ↓ checkCollapseConditions()
  ↓ Retorna nuevo estado
Cliente (setInterval cada 200ms)
  ↓ GET /api/game/state
  ↓ Recibe estado actualizado
  ↓ render()
  ↓ Actualiza UI
```

## Valores Configurables

En `game.js`, puedes ajustar:

```javascript
// Game loop
this.tickRate = 1000;  // Milisegundos por tick

// Desastres
this.poissonLambda = 0.5;  // Promedio de desastres/tick
this.disasterSeverityDist = [0.15, 0.3, 0.35, 0.15, 0.05];  // Distribución 1-5

// Dinámicas de población
birthRate = 1 + (hitMultiplier - 1) * 0.5 - this.averageTechLevel * 0.1;
deathRate = 0.1 + gasRatio * 0.2 + totalBuildings * 0.01;

// Costos de construcción
const costs = {
  EXTRACTOR_GAS: this.market.gas.price * 500,
  FACTORY_CHIPS: this.market.chips.price * 600,
  // etc...
};

// Costo de investigación
const cost = 1000 * Math.pow(2, leader.techLevel - 1);
```

## Condiciones de Colapso

```javascript
// Collapse conditions
if (gasRatio < 0.05 || copperRatio < 0.05 || botRatio >= 5) {
  this.gameActive = false;
  // GAS_DEPLETED | COPPER_DEPLETED | BOT_PARITY
}

// Alert conditions
if (gasRatio < 0.5) alerts.push('LOW_GAS');
if (copperRatio < 0.5) alerts.push('LOW_COPPER');
if (botRatio >= 1) alerts.push('BOT_ALERT');
```

## Performance

- **Actualización del cliente**: 200ms (5 FPS)
- **Game tick**: 1 segundo (1 Hz)
- **Tamaño del mapa**: 10×10 = 100 celdas por defecto
- **Número de jugadores**: 2 por defecto (escalable)

## Extensiones Futuras

1. **Sabotaje entre jugadores**
   - Agregar método `sabotage(playerId, targetX, targetY)`
   - Usar inventario de bombas

2. **Sistema de comercio**
   - Comunicación P2P entre jugadores
   - Ofertas y contraofert
   - Historial de transacciones

3. **Persistencia**
   - Base de datos (MongoDB, PostgreSQL)
   - Guardar/cargar partidas

4. **Multijugador en tiempo real**
   - WebSockets en lugar de polling HTTP
   - Chat en juego
   - Lobby de jugadores

5. **Estadísticas y replays**
   - Guardar histórico de ticks
   - Gráficos de tendencias
   - Sistema de ranking

---

**Última actualización**: Mayo 2026  
**Versión**: 0.1.0
