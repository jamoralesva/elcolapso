
## Especificación Técnica: Proyecto "COLAPSO"

### 1. Modelo de Datos y Entorno (El Mapa)
El entorno es una matriz de $N \times N$ celdas. Cada celda $C_{i,j}$ es un objeto con las siguientes propiedades:
*   **Recurso Natural:** `type` (Gas | Cobre | null), `volume` (float), `difficulty` (0.0 a 1.0).
*   **Infraestructura:** `buildings` (Lista, max 2).
*   **Efectos de Red:** `conductivity_bonus` (float).

**Regla de Generación (Procedural):**
*   **Agrupamiento:** Aplicar un algoritmo de ruido (tipo Perlin) para crear clústeres de recursos.
*   **Repulsión de Recursos:** Si $C_{i,j}$ tiene Gas, la probabilidad de Cobre en radio $r$ disminuye proporcionalmente a $1/distancia$.
*   **Dificultad Dinámica:** $D_{i,j} = \text{norm}(\text{volume}_{i,j} + \text{avg}(D_{vecinos}))$.

---

### 2. Dinámica del Cobre: El Grafo de Conductividad
Para integrar el Cobre al flujo de juego de forma crítica:
*   **Mecánica de Red:** Las celdas con yacimientos de Cobre actúan como nodos de conductividad. 
*   **Efecto:** Los Bots operando en celdas adyacentes a una mina de Cobre activa reciben un bono de eficiencia del $+15\%$ en velocidad de fabricación y reducción del $-10\%$ en consumo de Energón.
*   **Justificación:** El Cobre facilita la infraestructura eléctrica necesaria para el enjambre de bots.

---

### 3. Lógica de Mercado y Precios
El mercado es un **Automated Market Maker (AMM)** simple. El precio $P$ de un recurso $R$ se ajusta en cada turno $t$:
$$P_{t+1} = P_t \times (1 + \frac{\text{Ventas} - \text{Compras}}{\text{Stock Global}})$$
*   **Costo de Construcción:** El `cost_gold` de un edificio es una función lineal del precio actual de su producto en el mercado.

---

### 4. Árbol Tecnológico (I+D) y Rendimientos
Existen 5 niveles tecnológicos. 
*   **Costo de Salto ($C_L$):** Sigue una función logarítmica para representar rendimientos decrecientes: $C_L = \text{Base} \times \log_k(Nivel)$.
*   **Tiempo de Investigación ($T_L$):** $T_L = \text{Base} / (1 + \text{Nivel})$. *A mayor nivel, el tiempo de ejecución es menor, pero el costo de capital es prohibitivo.*

---

### 5. Motor de Simulación de Población y Entropía
*   **Población ($H$):** $\frac{dH}{dt} = (\text{TasaReguetón} \times \text{Hits}) - \text{TasaMuerte}(Gas) - \text{MuerteDesastres}$.
*   **Consumo Energón ($E$):** $E_{total} = (H \times \text{Base}_H \times \text{Hits}) + (\text{Bots} \times \text{Base}_B)$.
*   **Desastres (Proceso de Poisson):**
    *   En cada intervalo de tiempo $\Delta t$, la probabilidad de $k$ desastres es $P(k) = \frac{\lambda^k e^{-\lambda}}{k!}$.
    *   Si ocurre un desastre, se selecciona una celda aleatoria y se aplica un `Level` (1-5). El daño afecta a `buildings.health` y `population.count` en esa coordenada.

---

### 6. Condiciones de Terminación (Event: Colapso)
El sistema debe monitorear continuamente dos estados booleanos para disparar el `EndGame`:
1.  `GlobalResourceCheck`: $(\sum \text{Gas} < 5\% \text{Initial}) \lor (\sum \text{Cobre} < 5\% \text{Initial})$
2.  `BotParityCheck`: $\frac{\text{TotalBots}}{\text{TotalHumans}} \ge 5$

---

### Pros y Contras del Diseño para Implementación
*   **Pros:** El uso de matrices y un AMM facilita la escalabilidad y el despliegue en un entorno web o de microservicios. La lógica es desacoplada (el mercado no necesita saber quién compra, solo cuánto).
*   **Contras:** El balance de la distribución de Poisson y la tasa de consumo de gas requiere un *playtesting* intensivo para evitar que la partida termine en 2 minutos o dure 2 horas.
