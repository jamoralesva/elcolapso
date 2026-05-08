/**
 * Colapso Game Server
 * Express server with WebSocket-like polling for game updates
 */

const express = require('express');
const path = require('path');
const cors = require('cors');
const GameManager = require('./wiring');
const GameRouteHandler = require('./routes/game');
const Game = require('./core/game');

const app = express();
const PORT = process.env.PORT || 3000;

const gameManagerInstance = new GameManager();
const gameRoutes = new GameRouteHandler(gameManagerInstance);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));
app.use('/api', gameRoutes.getRouter());

// Serve HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});


/**
 * Start server
 */
app.listen(PORT, () => {
  console.log(`🎮 Colapso Game Server running on http://localhost:${PORT}`);
  console.log('Initializing game...');
  gameManagerInstance.initGame();
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  gameManagerInstance.disposeGame();
  process.exit(0);
});
