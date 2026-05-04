
## 1. Arquitectura del Motor de Juego (Game Loop)
El juego debe operar bajo un modelo de **Ticks** (intervalos de tiempo). En cada tick, el servidor debe:
1.  Actualizar la población (Nacimientos - Muertes).
2.  Procesar la producción de edificios.
3.  Ejecutar el Mercado (AMM) basado en el volumen del tick anterior.
4.  Lanzar el dado de Poisson para desastres naturales.
5.  Verificar condiciones de "Colapso".

---

## 2. Definición de Objetos (Esquemas JSON)

### Celda del Mapa (`Cell`)
```json
{
  "id": "uuid",
  "coordinates": {"x": 10, "y": 20},
  "resource": {
    "type": "GAS" | "COBRE" | null,
    "volume": 1500.50,
    "difficulty": 0.45 
  },
  "conductivity_active": true, // Calculado si hay una mina de cobre activa
  "buildings": [
    { "type": "EXTRACTOR", "owner_id": "player_1", "health": 100 },
    { "type": "FACTORY_CHIPS", "owner_id": "player_1", "health": 85 }
  ]
}
```

### Líder/Jugador (`Leader`)
```json
{
  "id": "player_1",
  "money": 5000.00,
  "tech_level": 3,
  "inventory": {
    "gas": 100, "cobre": 50, "chips": 10, "energon": 200, "bombas": 2
  }
}
```

---

## 3. Lógica de Negocio (Algoritmos)

### A. Dinámica del Cobre (Efecto de Red)
```javascript
function calculateConductivity(cell, map) {
  const neighbors = getNeighbors(cell, map);
  // Si la celda o vecinos tienen minas de cobre activas, activa el bono
  return neighbors.some(n => n.resource.type === 'COBRE' && n.buildings.has('EXTRACTOR'));
}

// Aplicación en producción de Bots
if (cell.conductivity_active) {
  bot_efficiency = base_efficiency * 1.15;
  energon_cost = base_cost * 0.90;
}
```

### B. I+D con Rendimientos Decrecientes
Para el costo de subir de nivel ($L$):
$$Cost(L) = Base\_Price \times 2^{(L-1)}$$
Para el tiempo de investigación ($T$):
$$Time(L) = \frac{Base\_Time}{1 + (0.5 \times L)}$$
*Nota: El costo duplica cada nivel, pero la velocidad de ejecución aumenta linealmente.*

### C. Generador de Desastres (Poisson)
En cada tick, el sistema genera $k$ eventos. Para cada evento, se elige una coordenada $(x, y)$ aleatoria.
```javascript
function applyDisaster(map, lambda) {
  const k = poissonSampler(lambda); // Número de desastres en este tick
  for (let i = 0; i < k; i++) {
    const targetCell = map.getRandomCell();
    const severity = Math.floor(Math.random() * 5) + 1;
    targetCell.buildings.forEach(b => b.health -= (severity * 20));
    globalPopulation -= (severity * population_multiplier);
  }
}
```

---

## 4. Dinámicas de Balance Crítico

*   **Sinergia Hits/Bombas:** `bomb_cost = base_cost * (1 / (1 + log(total_hits)))`. A medida que el reguetón domina, el costo de la guerra cae, incentivando el sabotaje en el *late-game*.
*   **Vida Humana vs Gas:** `human_lifespan = base_lifespan * (1 - (total_gas_consumed / initial_gas_reserve))`. Esto crea una presión mecánica para migrar a Bots antes de que la población colapse.

---

## 5. Evaluación de Implementación

### Pros
*   **Escalabilidad:** El uso de un AMM (Automated Market Maker) evita la necesidad de un sistema de emparejamiento de órdenes complejo; el precio es una simple función de estado.
*   **Modularidad:** Los desastres y la conductividad del cobre son capas independientes que se pueden activar o desactivar para balancear el juego sin romper el núcleo.

### Contras
*   **Carga Computacional:** Calcular la conductividad de red en cada tick para mapas grandes ($>100x100$) puede ser costoso. Se recomienda usar un sistema de **Invalidación de Caché** (solo recalcular cuando una mina de cobre se construye o destruye).

---
