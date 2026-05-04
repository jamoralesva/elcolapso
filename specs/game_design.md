# PoC "Colapso" el Juego

## Documento de Diseño: Mecanicas, Dinamicas

Es un juego de simulación multijugador.

*Objetivo*: Acumular la mayor cantidad de dinero hasta que ocurra un evento llamado "Colapso".

- Elementos del juego:
    - Recursos
    - Mapa
    - Mercado
    - Lideres
- Recursos:
    - Naturales:
        - Gas 
        - Cobre
    - Fabricados:
        - Chips
        - Energón
        - Reguetón
        - Bots
        - Bombas
    - Personas
    
-  Mapa: es una cuadricula. Cada celda puede tener  recursos “naturales” como Gas o Cobre. Una cuadricula solo puede tener un tipo de recurso. El tipo de recurso, la cantidad de recurso y la dificultad de extracción se define aleatoriamente al inicio de la partida. Siguiendo las siguientes reglas:
    - Si una celda de la cuadricula tiene un determinado recurso, es probable que las  celdas vecinas también lo tengan. Las concentraciones de Gas tienden a acumularse mas en  celdas alejadas de las retículas con cobre, específicamente proporcionalmente a la distancia de las concentraciones de Cobre, es como si ambos recursos se repelen.
    - Cada celda del mapa puede tener máximo dos edificios (Plantas/Fabricas)
    - La dificultad depende de la cantidad de recurso en la celda (entre mas cantidad mas difícil) y la dificultad promedio de las celdas vecinas.
- Mercado: Permite a los lideres comerciar con recursos. Calcula automáticamente los precios teniendo en cuenta las ventas y las compras.
- Lideres: Cada jugador actúa como líder, empieza con una cantidad de dinero base. Gana dinero vendiendo recursos en el mercado.

- Estado del juego:  El estado del juego visible para todos los jugadores
    - Precio del Gas
    - Precio del Cobre
    - Precio de los Chips
    - Precio del energón
    - Hits de regetón
    - Consumo de energía por personas
    - Consumo de energía por Bot



- Mecanicas/Acciones del jugador:
    - Invertir en Investigación y Desarrollo, para subir de nivel de tecnología. Solo hay 5 niveles. 
    - Construir (cuesta dinero y energón):
        - Plantas de extracción:  cada planta tiene una tasa de extracción que depende de: nivel de desarrollo tecnológico del jugador la dificultad inherente de extracción de cada recurso en la celda donde este construida la planta, medido como un factor entre 0 (muy fácil) y 1 (muy difícil).
            - Gas
            - Cobre
        - Fabricas: cada fabrica tienen una tasa de fabricación que depende de: nivel de desarrollo tecnológico y la dificultad de fabricación inherente a cada recurso.
            - Chips: requiere energón, personas o bots, 
            - Energón: requiere energón, personas o bots, cobre
            - Reguetón: requiere energón y personas o bots, entre mas fabricas de reguetón haya mas alta es la tasa de generación de personas.
            - Bombas: requiere energón y personas o bots
            - Bots: requiere energón
    - Sabotaje (cuesta dinero y energón): 
        - Poner bombas en las cuadriculas para sabotear a otros jugadores
            - Dañan o destruyen edificios

    - Dinamicas:
        -  Los precios de construcción de plantas y fabricas dependen del precio en el mercado del recurso que producen.
        - La velocidad de construcción de plantas y fabricas depende de la cantidad de personas en el juego. 
        - Subir de nivel de tecnología  tiene un costo en tiempo, el tiempo necesario para subir de nivel depende del nivel actual (entre mas alto el nivel mas rápido se sube pero cuesta mas energía y dinero). Entre mas alto el nivel de desarrollo promedio del juego (es decir el de todos los jugadores), menor es la tasa de generación  de personas. Subir de nivel mejora las tasas de extracción y fabricación.  El costo en dinero sigue una regla de rendimientos decrecientes.
        - Usar el sabotaje reducen la tasa de generación de personas.
        - Entre mas fabricas de reguetón haya, mayor es la tasa de hits.
        - Las personas consumen energía a una tasa base, pero entre mas alta la tasa de hits, consumen mas energía y aumenta también la tasa de producción de personas.
        - Entre mas plantas y fabricas haya, menor es la tasa de generación de personas.
        - El gas, cobre, energón, chips una vez usados dejan de existir.
        - Los personas tienen un tiempo de vida medio, entre mas gas se consuma en todo el juego, ese tiempo de vida tiende a disminuir.
        - Entre mas alta sea la tasa de hits, mas barato es producir bombas.
        - El evento “Colapso” se genera cuando se cumple alguna de las siguientes condiciones:
            - las reservas de gas y/o cobre llegan al 5%
            - La relación entre la población personas y bots es de 1 a 5 (una persona por cada 5 bots)
        - Se genera una alerta global, cuando se cumple alguna de las siguientes condiciones:
            - Las reservas de gas y/o cobre llegan al 50%
            - La relación entre la población personas y bots es de 1 a 1 (una persona por cada  bot)
        - Para evitar el riesgo de parálisis. Usando una distribución poisson de tiempo y espacio se generarán desastres naturales en las celdas. Los desastres eliminan personas del juego. Los desastres tienen nivel de 1 a 5 siendo el 3 el mas frecuente y los de nivel 1 y 5 los mas improbables. La cantidad de personas que se eliminan es proporcional al nivel del desastre.


Esta propuesta presenta un sistema de **simulación económica de suma cero con retroalimentación negativa**, que utiliza mecánicas de *4X* (exploración, expansión, explotación y exterminio) simplificadas. Desde la perspectiva de la ludología y la economía del juego, el diseño es robusto pero presenta riesgos críticos de equilibrio.

---

## 1. Análisis de Sistemas y Bucles de Retroalimentación

El juego se basa en un **Bucle de Refuerzo Positivo** (el dinero genera recursos que generan más dinero) contrarrestado por un **Bucle de Retroalimentación Negativa** (el crecimiento agota el tiempo de vida del juego y encarece la operación).

### Pros:
*   **Gestión de Externalidades:** Es brillante cómo el "Reguetón" actúa como un multiplicador de población pero también de consumo energético. Esto obliga al jugador a balancear la mano de obra con el costo operativo.
*   **Condiciones de Victoria Transicionales:** El evento "Colapso" introduce un dilema del prisionero: si todos aceleran para ganar más dinero, todos pierden tiempo de juego.
*   **Emergencia Geográfica:** La regla de repulsión entre Gas y Cobre crea "biomas" económicos. Esto fomenta el comercio o el conflicto territorial, lo cual es vital para el multijugador.

### Contras:
*   **El Efecto "Snowball" (Bola de Nieve):** Al no haber mecanismos de redistribución, el primer jugador que alcance el Nivel 5 de tecnología dominará el mercado de tal forma que los demás no podrán alcanzarlo, ya que el costo de construcción sube con el precio del mercado.
*   **Ambigüedad del "Bot":** Si los Bots consumen energía pero no tienen la fragilidad de las "Personas" (que mueren por el Gas), la estrategia dominante (*Dominant Strategy*) será siempre reemplazar a los humanos lo antes posible, ignorando la mecánica de población.

---

## 2. Equilibrio de Recursos y Mecánicas

| Elemento | Observación Crítica |
| :--- | :--- |
| **Mapa / Cuadrícula** | La dificultad ligada a la cantidad es contraintuitiva. Usualmente, los yacimientos ricos son más fáciles de explotar inicialmente. Aquí, el juego castiga el éxito geográfico. |
| **Reguetón / Personas** | Funciona como una mecánica de "Felicidad/Población" clásica (estilo *Civilization*), pero su impacto en los "Hits" parece desconectado de la utilidad real, más allá del consumo. |
| **Sabotaje** | Si el costo de una bomba es menor al daño que causa, el juego se convertirá en un *griefing simulator* donde nadie construye porque es más barato destruir. |

---

## 3. El Evento "Colapso": Análisis de Riesgo
El "Colapso" no es un estado de fin de juego tradicional, sino un cronómetro de entropía. 
1.  **Riesgo de Parálisis:** Si los jugadores son muy conservadores para evitar el 50% de reserva, el juego puede volverse lento y aburrido.
2.  **Riesgo de Suicidio Táctico:** Un jugador que va perdiendo puede forzar el colapso (agotando el gas a propósito) para evitar que el líder acumule más dinero. Esto se conoce como *kingmaking* o sabotaje de final de partida.

---

## 1. Análisis de Dinámicas y Equilibrio (Balance)

### Pros
*   **Mitigación del Monopolio:** Al aplicar rendimientos decrecientes al costo de Investigación y Desarrollo (I+D), evitas que un solo jugador se despegue indefinidamente. Esto genera un **punto de equilibrio de Nash** donde los líderes deben decidir si siguen invirtiendo en eficiencia marginal o si desvían ese capital a la defensa/sabotaje.
*   **Sinergia de la "Cultura del Sabotaje":** Relacionar la tasa de hits de Reguetón con el abaratamiento de las bombas es una mecánica de diseño coherente. Crea una ruta de "Victoria por Caos" o agresión, permitiendo que un jugador con poca tecnología pero mucha cultura popular sea una amenaza seria.
*   **Gestión de la Incertidumbre (Poisson):** Los desastres naturales actúan como un **ruido sistémico** necesario. Al eliminar personas (mano de obra), afectan la velocidad de construcción y el consumo de energía, impidiendo que los jugadores calculen con absoluta certeza matemática el fin de la partida.

### Contras y Riesgos de Diseño
*   **La Paradoja de los Hits:** Si los hits aumentan la producción de personas pero los desastres las eliminan, el jugador que apuesta por el Reguetón podría verse atrapado en un ciclo donde solo repone pérdidas sin avanzar en la acumulación de dinero.
*   **Inconsistencia Lógica en I+D:** Mencionas que "entre más alto el nivel más rápido se sube". En el diseño industrial real (y en la mayoría de los árboles tecnológicos de juegos), la innovación se vuelve más lenta y difícil a medida que se llega a la frontera del conocimiento. Si es más rápido, el juego acelerará violentamente hacia el final, reduciendo el tiempo de toma de decisiones estratégicas.

---

## 2. Modelado de Riesgos: El Factor Poisson

La elección de una **Distribución de Poisson** para los desastres es acertada para simular eventos discretos e independientes en el tiempo. Sin embargo, debes considerar:
1.  **Densidad de Eventos ($\lambda$):** Si el valor de $\lambda$ es muy alto, la población humana nunca alcanzará la masa crítica necesaria para competir con los bots, forzando el "Colapso" prematuramente por la proporción 1:5.
2.  **Distribución Espacial:** Si los desastres ocurren en celdas aleatorias, los jugadores que controlan "clústeres" grandes de edificios son estadísticamente más vulnerables. Esto castiga la expansión geográfica excesiva.

---

## 3. Matriz de Impacto de Recursos

| Acción | Impacto en Población | Impacto en Economía | Impacto en Tiempo de Juego |
| :--- | :--- | :--- | :--- |
| **I+D (Nivel Alto)** | Negativo (Baja natalidad) | Positivo (Eficiencia) | Acelera el Colapso |
| **Hits de Reguetón** | Positivo (Natalidad/Consumo) | Neutral/Agresivo (Bombas) | Variable |
| **Uso de Gas** | Negativo (Esperanza de vida) | Positivo (Energía) | Reduce Tiempo de Juego |
| **Desastres** | Negativo (Muerte directa) | Negativo (Menor construcción) | Retrasa o acelera según balance |

---

## 4. Evaluación Crítica
El juego se ha transformado en una crítica mordaz a la **aceleración tecnológica y el extractivismo**. La victoria no se basa solo en producir, sino en gestionar la decadencia del sistema. 

**Debilidad detectada:** El "Cobre" parece ser el recurso menos dinámico. Mientras el Gas afecta la vida y los Chips/Energón son necesarios para casi todo, el Cobre es solo un ingrediente. Podría beneficiarse de tener una propiedad física en el mapa (ej. conductividad que afecte la eficiencia de los bots en celdas vecinas).

