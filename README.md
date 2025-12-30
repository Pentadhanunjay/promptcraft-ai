# PromptCraft AI - Multi-LLM Meta Prompt Generator

A powerful web application that uses multiple Large Language Models (LLMs) to generate optimized, model-specific prompts based on official prompt-engineering best practices.

## 🎯 What This App Does

**PromptCraft AI is NOT a chatbot.** It's a **Meta Prompt Generator** that:
1. Takes your idea and target AI model (ChatGPT, Gemini, Claude, etc.)
2. Uses real AI (Groq/LLaMA 3, Gemini, or Hugging Face) to understand your intent
3. Applies model-specific prompt engineering best practices
4. Generates an optimized, ready-to-use prompt for your target model

## 🏗️ Architecture

### Multi-LLM System with Intelligent Fallback

```
User Request → Orchestrator → [Groq (Primary) → Gemini (Secondary) → Hugging Face (Fallback)]
                                      ↓
                            AI-Generated Optimized Prompt
```

**Priority Order:**
1. **Groq (LLaMA 3)** - Primary (Fastest, Recommended)
2. **Google Gemini** - Secondary
3. **Hugging Face** - Fallback

The system automatically tries each LLM in order until one succeeds.

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure API Keys

**IMPORTANT:** You need at least ONE API key to use the AI features.

1. Copy the example file:
   ```bash
   cd server
   cp .env.example .env
   ```

2. Edit `.env` and add your API key(s):
   ```env
   # Get Groq API key (Recommended - Free tier available)
   # https://console.groq.com/keys
   GROQ_API_KEY=your_actual_groq_api_key_here

   # Optional: Add more for redundancy
   GEMINI_API_KEY=your_gemini_key_here
   HUGGINGFACE_API_KEY=your_hf_key_here
   ```

### 3. Get Your API Keys

#### Groq (Recommended - Fast & Free)
- Visit: https://console.groq.com/keys
- Sign up and create an API key
- Free tier includes generous usage limits

#### Google Gemini (Optional)
- Visit: https://makersuite.google.com/app/apikey
- Sign in with Google account
- Generate API key

#### Hugging Face (Optional)
- Visit: https://huggingface.co/settings/tokens
- Create account and generate token

### 4. Run the Application

```bash
# Terminal 1 - Backend
cd server
node server.js

# Terminal 2 - Frontend
cd client
npm run dev
```

### 5. Verify Setup

Open http://localhost:5173 in your browser.

**Check Server Status:**
- Visit: http://localhost:5000/api/health
- You should see which LLM providers are configured

## 📁 Project Structure

```
PromptCraft AI/
├── server/
│   ├── llms/
│   │   ├── groq.js           # Groq/LLaMA 3 adapter
│   │   ├── gemini.js         # Google Gemini adapter
│   │   └── huggingface.js    # Hugging Face adapter
│   ├── orchestrator.js       # Multi-LLM fallback logic
│   ├── src/
│   │   └── engine.js         # Main prompt generation engine
│   ├── knowledge-base/       # Model-specific rules (JSON)
│   ├── .env.example          # API key template
│   └── server.js             # Express server
└── client/                   # React frontend
```

## 🔧 How It Works

### 1. User Input
- Select target model (ChatGPT, Gemini, Claude)
- Choose content type (Text, Code, Image, etc.)
- Describe their idea

### 2. Backend Processing
```javascript
// Load model-specific rules
const rules = loadModelRules('ChatGPT');

// Build meta-prompt
const metaPrompt = `
  Generate an optimized prompt for ChatGPT...
  User's idea: "${userIdea}"
  Best practices: ${rules.best_practices}
  Structure: ${rules.structure}
`;

// Use LLM Orchestrator (tries Groq → Gemini → HF)
const result = await orchestrator.generatePrompt(rules, contentType, userIdea);
```

### 3. AI Generation
The Meta LLM (Groq/Gemini/HF) analyzes:
- Target model's requirements
- Prompt engineering best practices
- User's intent
- Content type specifications

### 4. Output
Returns a professionally crafted, model-specific prompt ready to paste into the target AI.

## ⚠️ Error Handling

### No API Keys Configured
If you haven't added any API keys, the app will:
- Show a friendly error message
- Provide setup instructions
- Return a basic template prompt as fallback

### API Rate Limits
The orchestrator automatically falls back to the next provider if one fails.

## 🎨 Frontend Features

- **Clean UI**: Modern glassmorphism design
- **Model Selection**: ChatGPT, Gemini, Claude support
- **Content Types**: Text, Code, Image, Video, Audio
- **Prompt History**: Save and reuse previous prompts
- **Authentication UI**: Login/Signup (UI only, no backend yet)

## 🔐 Security Notes

- **Never commit `.env` file** (already in `.gitignore`)
- API keys are loaded via `process.env` only
- All LLM calls are backend-only
- Frontend never sees API keys

## 📊 Monitoring

Check server logs to see which LLM provider was used:
```
[Orchestrator] Attempting to use Groq (LLaMA 3)...
[Orchestrator] ✓ Successfully generated prompt using Groq (LLaMA 3)
[Engine] Prompt generated using: Groq (LLaMA 3)
```

## 🛠️ Troubleshooting

### "LLM service not configured"
- Make sure you created a `.env` file in the `server/` directory
- Add at least one API key
- Restart the server

### "All LLM services failed"
- Check your API keys are valid
- Verify you have internet connection
- Check API provider status pages

### Server won't start
- Make sure port 5000 is not in use
- Run `npm install` in the server directory
- Check for syntax errors in `.env` file

## 📝 License

MIT License - Feel free to use and modify!

## 🤝 Contributing

This is a personal project, but suggestions are welcome!

---

**Built with ❤️ using React, Express, and Multiple LLMs**
