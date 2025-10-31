// api/claim.js - Vercel serverless function

require('dotenv').config();
const fetch = require('node-fetch');

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, reason: 'Method not allowed' });
  }
  
  const TOKEN = process.env.LICHESS_TOKEN;
  
  if (!TOKEN) {
    return res.status(500).json({ success: false, reason: 'Server configuration error' });
  }
  
  // In-memory store (will reset on each deployment, consider using a database for production)
  const winners = {}; // Note: This is per-instance, use external storage for production
  
  const { gameId, username } = req.body;
  
  if (!gameId || !username) {
    return res.json({ success: false, reason: 'Missing gameId or username' });
  }
  
  // Check if already claimed (this would need external storage for production)
  // For now, we'll skip this check since winners object resets
  
  try {
    const url = `https://lichess.org/game/export/${gameId}?moves=0&tags=1`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${TOKEN}` }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch game: ${response.status}`);
    }
    
    const pgn = await response.text();
    
    // Extract White, Black, Result from PGN
    const getHeader = (name) => {
      const m = pgn.match(new RegExp(`\\[${name} "([^"]+)"\\]`));
      return m ? m[1] : null;
    };
    
    const white = getHeader('White');
    const black = getHeader('Black');
    const result = getHeader('Result');
    
    let winnerUser = null;
    if (result === '1-0') winnerUser = white;
    else if (result === '0-1') winnerUser = black;
    
    if (!winnerUser) {
      return res.json({ success: false, reason: 'Game drawn or not finished yet' });
    }
    
    if (winnerUser.toLowerCase() !== username.toLowerCase()) {
      return res.json({ success: false, reason: `Winner is ${winnerUser}, not ${username}` });
    }
    
    // Generate secret code
    const code = `DAD-${Math.random().toString(36).slice(2,8).toUpperCase()}`;
    
    res.json({ success: true, code });
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, reason: err.message });
  }
};

