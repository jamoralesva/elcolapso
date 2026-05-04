# 🎮 COLAPSO - Juego de Simulación Multijugador

Una versión básica del juego de simulación multijugador Colapso, implementada con Node.js en el backend y Vanilla JavaScript + HTML5 en el frontend.

## 🚀 Inicio Rápido

### Requisitos
- Node.js (v14+)
- npm

### Instalación en macOS

#### Opción 1: Instalación automática (Recomendada)
```bash
cd /Users/alejandromorales/ws/colapso
chmod +x install.sh
./install.sh
```

#### Opción 2: Instalación manual
1. **Instalar Homebrew** (si no lo tienes):
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. **Instalar Node.js**:
   ```bash
   brew install node
   ```

3. **Verificar la instalación**:
   ```bash
   node --version
   npm --version
   ```

4. **Instalar dependencias**:
   ```bash
   cd /Users/alejandromorales/ws/colapso
   npm install
   ```

### Ejecutar el Juego

```bash
npm start
```

El servidor estará disponible en: **http://localhost:3000**

Abre tu navegador y ve a `http://localhost:3000` para jugar 🎮

## 📋 Características Implementadas

### Game Loop
- ✅ Sistema de ticks (1 segundo por tick)
- ✅ Actualización de población (nacimientos/muertes)
- ✅ Procesamiento de producción de edificios
- ✅ Dinámicas de mercado (AMM)
- ✅ Generador de desastres (Poisson)
- ✅ Detección de condiciones de colapso

### Mecánicas del Juego
- ✅ Mapa procedural con recursos (Gas, Cobre)
- ✅ Recursos naturales con dificultad variable
- ✅ Sistema de población global
- ✅ Mercado automatizado (precios dinámicos)
- ✅ Investigación y Desarrollo (5 niveles)
- ✅ Construcción de edificios
- ✅ Inventario de recursos

### Edificios Disponibles
- 🏭 Planta Extractora de Gas
- 🏭 Planta Extractora de Cobre
- ⚙️ Fábrica de Chips
- ⚡ Fábrica de Energón
- 🎵 Fábrica de Reguetón
- 💣 Fábrica de Bombas
- 🤖 Fábrica de Bots

### Dinámicas Implementadas
- ✅ Bono de conductividad (Cobre adyacente)
- ✅ Rendimientos decrecientes en I+D
- ✅ Consumo de gas afecta esperanza de vida
- ✅ Desastres naturales dañan edificios y población
- ✅ Precio de bombas baja con hits de reguetón
- ✅ Eficiencia de bots aumenta con tecnología

### Condiciones de Colapso
- ❌ Gas llega al 5%
- ❌ Cobre llega al 5%
- ❌ Relación Bots/Humanos ≥ 5:1

### Alertas
- ⚠️ Gas llega al 50%
- ⚠️ Cobre llega al 50%
- ⚠️ Paridad Bots/Humanos (1:1)

## 🎮 Controles

### Jugar
1. **Ver Mapa**: La cuadrícula mostrará recursos y edificios
   - `G` = Gas (azul)
   - `C` = Cobre (naranja)
   - Números = cantidad de edificios
   
2. **Construir**: Haz clic en una celda y selecciona el tipo de edificio
   
3. **Investigar**: Presiona el botón "I+D (Siguiente Nivel)" para subir de tecnología

4. **Ver Mercado**: Los precios aparecen en la barra inferior

## 📊 API Endpoints

### Estado del Juego
```
GET /api/game/state       - Obtiene estado actual
POST /api/game/start      - Inicia/reinicia juego
GET /api/game/map         - Datos del mapa
GET /api/game/cell/:x/:y  - Detalles de celda específica
```

### Acciones del Jugador
```
POST /api/game/build      - Construir estructura
POST /api/game/research   - Investigar tecnología
POST /api/game/sell       - Vender recurso
GET /api/game/leader/:id  - Info del jugador
```

### Salud
```
GET /api/health           - Estado del servidor
```

## 🏗️ Estructura del Proyecto

```
colapso/
├── package.json
├── README.md
├── src/
│   ├── server/
│   │   ├── server.js      # Servidor Express
│   │   └── game.js        # Lógica del juego
│   └── client/
│       ├── index.html     # Interfaz HTML5
│       └── client.js      # Lógica del cliente
└── specs/
    ├── game_design.md
    ├── technical_design.md
    └── technical_game_architecture.md
```

## 🎨 Interfaz

La interfaz es completamente textual (sin imágenes):
- **Panel Izquierdo**: Mapa interactivo con celdas
- **Panel Derecho**: Estado global, inventario del jugador, alertas
- **Barra Inferior**: Precios del mercado en tiempo real
- **Encabezado**: Título y contador de ticks

## 🔬 Lógica de Simulación

### Población
```
Nacimientos = Población × (1 + HitsBonus × 0.5 - TecLevel × 0.1) × 0.01
Muertes = Población × (0.1 + GasRatio × 0.2 + NumEdificios × 0.01) × 0.01
```

### Mercado (AMM)
```
Precio = Precio_anterior × (1 + (Ventas - Compras) / Stock × 0.1)
```

### Desastres (Poisson)
```
λ = 0.5 eventos por tick
Severidad: [15%, 30%, 35%, 15%, 5%] para niveles 1-5
Daño = Severidad × 20 puntos de salud del edificio
```

### I+D
```
Costo = Base × 2^(Nivel-1)
Tiempo: Instantáneo en ticks (con cooldown real: Nivel × 1 segundo)
```

## 🛠️ Desarrollo

Para modificar la lógica del juego:
1. Edita `src/server/game.js` para cambiar mecánicas
2. Edita `src/client/client.js` para cambiar la interfaz
3. Los cambios se aplicarán cuando reinicies el servidor

## 📝 Notas

- El juego ejecuta 2 jugadores por defecto
- Un tick toma 1 segundo real
- El mercado se actualiza automáticamente cada tick
- Los desastres son completamente aleatorios
- La interfaz se actualiza cada 200ms

## ⚡ Próximas Mejoras Sugeridas

- [ ] Multiplicador para velocidad de juego
- [ ] Sabotaje entre jugadores
- [ ] Sistema de negociación entre jugadores
- [ ] Persistencia de datos
- [ ] Estadísticas y gráficos
- [ ] Interfaz mejorada con animaciones
- [ ] Sistema de chat entre jugadores
- [ ] Más de 2 jugadores simultáneos
- [ ] Móvil responsive

## 📄 Licencia

MIT

---

**Créado**: Mayo 2026
**Versión**: 0.1.0 (Prototipo Básico)
