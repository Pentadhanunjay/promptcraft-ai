require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/database');
const Prompt = require('./models/Prompt');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(bodyParser.json());

// Connect to MongoDB
let isDBConnected = false;
connectDB().then(connected => {
    isDBConnected = connected;
});

// Routes
// Routes
const engine = require('./src/engine');
const authMiddleware = require('./src/auth_middleware');

// Health check endpoint

// Health check endpoint
app.get('/api/health', (req, res) => {
    const status = engine.getProviderStatus();
    res.json({
        status: 'running',
        llmProviders: status,
        database: isDBConnected ? 'connected' : 'disconnected'
    });
});

// --- Auth Routes ---

// Signup
app.post('/api/auth/signup', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Please provide username, email and password' });
    }

    if (!isDBConnected) {
        return res.status(503).json({ error: 'Database not connected' });
    }

    try {
        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            username,
            email,
            password: hashedPassword
        });

        // Create token
        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || 'promptcraft_secret_key',
            { expiresIn: '30d' }
        );

        res.status(201).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Failed to create account', details: error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Please provide email and password' });
    }

    if (!isDBConnected) {
        return res.status(503).json({ error: 'Database not connected' });
    }

    try {
        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Create token
        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || 'promptcraft_secret_key',
            { expiresIn: '30d' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed', details: error.message });
    }
});

// Generate prompt endpoint
app.post('/api/generate-prompt', authMiddleware, async (req, res) => {
    const { model, contentType, idea } = req.body;

    if (!model || !contentType || !idea) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    if (idea.length > 2000) {
        return res.status(400).json({ error: 'Prompt idea is too long (max 2000 characters)' });
    }

    try {
        const result = await engine.generatePrompt(model, contentType, idea);

        // Save to MongoDB if connected
        if (isDBConnected && result.prompt) {
            try {
                const promptDoc = new Prompt({
                    idea,
                    generatedPrompt: result.prompt,
                    targetModel: model,
                    contentType,
                    metaLLM: result.usedProvider || 'Unknown',
                    userId: req.user.id // Associate with logged-in user
                });
                await promptDoc.save();
                console.log('✓ Prompt saved to MongoDB for user:', req.user.email);
            } catch (dbError) {
                console.error('Failed to save to MongoDB:', dbError.message);
                // Don't fail the request if DB save fails
            }
        }

        res.json({ prompt: result.prompt });
    } catch (error) {
        console.error('Generation execution error:', error);
        res.status(500).json({
            error: 'Failed to generate prompt',
            details: error.message
        });
    }
});

// Get all prompts (latest first)
app.get('/api/prompts', authMiddleware, async (req, res) => {
    console.log(`[API] GET /api/prompts called by user: ${req.user.email}`);
    if (!isDBConnected) {
        return res.status(503).json({
            error: 'Database not connected',
            message: 'MongoDB is not configured. Add MONGODB_URI to .env file.'
        });
    }

    try {
        // Filter by userId
        const prompts = await Prompt.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .limit(100);

        console.log(`[API] Found ${prompts.length} prompts for user`);
        res.json({ prompts, count: prompts.length });
    } catch (error) {
        console.error('Error fetching prompts:', error);
        res.status(500).json({ error: 'Failed to fetch prompts' });
    }
});

// Get single prompt by ID
app.get('/api/prompts/:id', async (req, res) => {
    console.log(`[API] GET /api/prompts/${req.params.id} called`);

    if (!isDBConnected) {
        return res.status(503).json({ error: 'Database not connected' });
    }

    try {
        const prompt = await Prompt.findById(req.params.id);

        if (!prompt) {
            return res.status(404).json({ error: 'Prompt not found' });
        }

        res.json({ prompt });
    } catch (error) {
        console.error('Error fetching prompt:', error);
        res.status(500).json({ error: 'Failed to fetch prompt' });
    }
});

// Delete prompt by ID
// Delete prompt by ID
app.delete('/api/prompts/:id', authMiddleware, async (req, res) => {
    console.log(`[API] DELETE /api/prompts/${req.params.id} called by user: ${req.user.email}`);
    if (!isDBConnected) {
        return res.status(503).json({ error: 'Database not connected' });
    }

    try {
        // Ensure prompt belongs to user
        const prompt = await Prompt.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!prompt) {
            // Check if prompt exists but belongs to another user (optional, for security usually return 404)
            return res.status(404).json({ error: 'Prompt not found or access denied' });
        }

        res.json({
            message: 'Prompt deleted successfully',
            deletedPrompt: prompt
        });
    } catch (error) {
        console.error('Error deleting prompt:', error);
        res.status(500).json({ error: 'Failed to delete prompt' });
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 PromptCraft AI Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health\n`);

    // Show LLM provider status
    const status = engine.getProviderStatus();
    console.log('🤖 LLM Provider Status:');
    status.forEach(({ name, available }) => {
        console.log(`   ${available ? '✓' : '✗'} ${name}: ${available ? 'Ready' : 'Not configured'}`);
    });
    console.log('');

    // Log registered routes
    console.log('📍 Registered API Routes:');
    console.log('   GET    /api/health');
    console.log('   POST   /api/auth/signup');
    console.log('   POST   /api/auth/login');
    console.log('   POST   /api/generate-prompt');
    console.log('   GET    /api/prompts');
    console.log('   GET    /api/prompts/:id');
    console.log('   DELETE /api/prompts/:id');
    console.log('');
});
