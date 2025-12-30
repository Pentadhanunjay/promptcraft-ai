const GroqAdapter = require('./llms/groq');
const GeminiAdapter = require('./llms/gemini');
const HuggingFaceAdapter = require('./llms/huggingface');

/**
 * LLM Orchestrator
 * Manages multiple LLM providers with intelligent fallback
 * Priority: Groq (Primary) → Gemini (Secondary) → Hugging Face (Fallback)
 */
class LLMOrchestrator {
    constructor() {
        this.adapters = [
            { name: 'Groq (LLaMA 3)', adapter: new GroqAdapter(), priority: 1 },
            { name: 'Google Gemini', adapter: new GeminiAdapter(), priority: 2 },
            { name: 'Hugging Face', adapter: new HuggingFaceAdapter(), priority: 3 }
        ];
    }

    /**
     * Generate a prompt using the first available LLM
     * @param {Object} modelRules - Target model's prompt engineering rules
     * @param {string} contentType - Type of content to generate
     * @param {string} userIdea - User's idea/request
     * @returns {Promise<Object>} - { prompt: string, usedProvider: string }
     */
    async generatePrompt(modelRules, contentType, userIdea) {
        const errors = [];

        // Try each adapter in priority order
        for (const { name, adapter } of this.adapters) {
            if (!adapter.isAvailable()) {
                console.log(`[Orchestrator] ${name} not configured, skipping...`);
                errors.push(`${name}: API key not configured`);
                continue;
            }

            try {
                console.log(`[Orchestrator] Attempting to use ${name}...`);
                const prompt = await adapter.generatePrompt(modelRules, contentType, userIdea);
                console.log(`[Orchestrator] ✓ Successfully generated prompt using ${name}`);

                return {
                    prompt,
                    usedProvider: name
                };
            } catch (error) {
                console.error(`[Orchestrator] ${name} failed:`, error.message);
                errors.push(`${name}: ${error.message}`);
                continue;
            }
        }

        // All adapters failed
        throw new Error(
            `All LLM services failed or are not configured.\n\n` +
            `Errors:\n${errors.map(e => `- ${e}`).join('\n')}\n\n` +
            `Please add at least one API key to your .env file:\n` +
            `- GROQ_API_KEY (recommended)\n` +
            `- GEMINI_API_KEY\n` +
            `- HUGGINGFACE_API_KEY`
        );
    }

    /**
     * Get status of all LLM providers
     */
    getStatus() {
        return this.adapters.map(({ name, adapter }) => ({
            name,
            available: adapter.isAvailable()
        }));
    }
}

module.exports = LLMOrchestrator;
