// server.js

require('dotenv').config();

const express = require('express');
const fetch = require('node-fetch');

const app = express();
const path = require('path');

app.use(express.json());
// Serve static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname)));

// Enable CORS for local development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

const TOKEN = process.env.LICHESS_TOKEN;

if (!TOKEN) {
  console.error("Please set LICHESS_TOKEN in .env");
  process.exit(1);
}

// In-memory store for winners (optional: can use a file)
const winners = {};

// Helper: fetch game info from Lichess
async function fetchGameInfo(gameId) {
  const url = `https://lichess.org/game/export/${gameId}?moves=0&tags=1`;
  
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${TOKEN}` }
  });
  
  if (!res.ok) throw new Error(`Failed to fetch game: ${res.status}`);
  
  const pgn = await res.text();
  
  // Extract White, Black, Result from PGN
  const getHeader = (name) => {
    const m = pgn.match(new RegExp(`\\[${name} "([^"]+)"\\]`));
    return m ? m[1] : null;
  };
  
  const white = getHeader('White');
  const black = getHeader('Black');
  const result = getHeader('Result'); // "1-0", "0-1", "1/2-1/2"
  
  return { white, black, result };
}

// POST /claim
// body: { gameId: "abcd1234", username: "DadUsername" }
app.post('/claim', async (req, res) => {
  const { gameId, username } = req.body;
  
  if (!gameId || !username) {
    return res.json({ success: false, reason: 'Missing gameId or username' });
  }
  
  if (winners[username]) {
    return res.json({ success: true, code: winners[username], already: true });
  }
  
  try {
    const info = await fetchGameInfo(gameId);
    
    let winnerUser = null;
    if (info.result === '1-0') winnerUser = info.white;
    else if (info.result === '0-1') winnerUser = info.black;
    
    if (!winnerUser) {
      return res.json({ success: false, reason: 'Game drawn or not finished yet' });
    }
    
    if (winnerUser.toLowerCase() !== username.toLowerCase()) {
      return res.json({ success: false, reason: `Winner is ${winnerUser}, not ${username}` });
    }
    
    // Generate secret code
    const code = `DAD-${Math.random().toString(36).slice(2,8).toUpperCase()}`;
    winners[username] = code;
    
    res.json({ success: true, code });
    
  } catch (err) {
    console.error(err);
    res.json({ success: false, reason: err.message });
  }
});

// Serve index.html for root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Game is available at: http://localhost:${PORT}`);
});

