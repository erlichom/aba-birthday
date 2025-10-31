# Birthday CAPTCHA Game 🎂

A fun progressive web game to prove you're not a robot, ending with a chess challenge!

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```
LICHESS_TOKEN=your_token_here
PORT=3000
```

3. Start the server:
```bash
npm start
```

4. Open in browser:
```
http://localhost:3000
```

## Deploy to Make Public

### Option 1: Vercel (Recommended)
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts

### Option 2: Heroku
1. Install Heroku CLI
2. Run:
```bash
heroku create your-app-name
heroku config:set LICHESS_TOKEN=your_token
git push heroku main
```

### Option 3: Railway
1. Connect your GitHub repo to Railway
2. Add environment variables
3. Deploy!

### Option 4: Quick Public Access (ngrok)
```bash
npx ngrok http 3000
```
This gives you a public URL instantly!

