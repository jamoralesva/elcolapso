/**
 * Colapso Game Server
 * Express server with WebSocket-like polling for game updates
 */

const express = require('express');
const path = require('path');
const cors = require('cors');
const gameRoutes = require('./routes/game');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));


/**
 * Routes
 */

// Serve HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.use('/api', gameRoutes);
/**
 * Start server
 */
app.listen(PORT, () => {
  console.log(`🎮 Colapso Game Server running on http://localhost:${PORT}`);
  console.log('Initializing game...');
  initGame();
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  if (gameInterval) clearInterval(gameInterval);
  process.exit(0);
});
