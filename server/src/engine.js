const fs = require('fs');
const path = require('path');
const LLMOrchestrator = require('../orchestrator');
const Prompt = require('../models/Prompt'); // Import Mongoose model

const KNOWLEDGE_BASE_PATH = path.join(__dirname, '../knowledge-base');
const orchestrator = new LLMOrchestrator();

/**
 * Load model-specific prompt engineering rules from JSON
 */
function loadModelRules(model) {
    const filename = `${model.toLowerCase()}.json`;
    const filePath = path.join(KNOWLEDGE_BASE_PATH, filename);

    if (!fs.existsSync(filePath)) {
        throw new Error(`Model rules not found for: ${model}`);
    }

    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
}

/**
 * Generate an optimized prompt using Multi-LLM Meta Prompt Generator
 * @param {string} model - Target model (ChatGPT, Gemini, Claude, etc.)
 * @param {string} contentType - Type of content to generate
 * @param {string} idea - User's idea/request
 * @returns {Promise<Object>} - { prompt: string, usedProvider: string }
 */
async function generatePrompt(model, contentType, idea) {
    try {
        // Load model-specific rules
        const modelRules = loadModelRules(model);

        // Use LLM Orchestrator to generate the prompt
        const result = await orchestrator.generatePrompt(modelRules, contentType, idea);

        console.log(`[Engine] Prompt generated using: ${result.usedProvider}`);

        // ✅ Save to MongoDB if connected
        try {
            const newPrompt = new Prompt({
                idea,
                generatedPrompt: result.prompt,
                targetModel: model,
                contentType,
                metaLLM: result.usedProvider
            });
            await newPrompt.save();
            console.log('[Engine] Prompt saved to MongoDB');
        } catch (dbError) {
            console.warn('[Engine] Failed to save prompt to MongoDB:', dbError.message);
        }

        // Return both prompt and provider info
        return {
            prompt: result.prompt,
            usedProvider: result.usedProvider
        };
    } catch (error) {
        console.error('[Engine] Error:', error.message);

        if (error.message.includes('not configured')) {
            return {
                prompt: `⚠️ LLM Service Not Configured

${error.message}

For now, here's a basic template prompt:
"Create a ${contentType} based on: ${idea}"`,
                usedProvider: 'None'
            };
        }

        throw error;
    }
}

/**
 * Get status of all LLM providers
 */
function getProviderStatus() {
    return orchestrator.getStatus();
}

module.exports = { generatePrompt, getProviderStatus };
