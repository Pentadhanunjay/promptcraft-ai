const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Google Gemini LLM Adapter (Secondary Meta-Prompt Generator)
 * Uses Gemini to generate optimized prompts
 */
class GeminiAdapter {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.client = null;

        if (this.apiKey) {
            this.client = new GoogleGenerativeAI(this.apiKey);
        }
    }

    /**
     * Check if the adapter is configured
     */
    isAvailable() {
        return !!this.client;
    }

    /**
     * Generate an optimized prompt using Google Gemini
     * @param {Object} modelRules - Target model's prompt engineering rules
     * @param {string} contentType - Type of content to generate
     * @param {string} userIdea - User's idea/request
     * @returns {Promise<string>} - AI-generated optimized prompt
     */
    async generatePrompt(modelRules, contentType, userIdea) {
        if (!this.isAvailable()) {
            throw new Error('Gemini API key not configured');
        }

        try {
            // Build meta-prompt for the LLM
            const metaPrompt = this.buildMetaPrompt(modelRules, contentType, userIdea);

            // Get Gemini model
            const model = this.client.getGenerativeModel({ model: 'gemini-1.5-flash' });

            // Generate content
            const result = await model.generateContent(metaPrompt);
            const response = await result.response;
            const text = response.text();

            return text || 'Failed to generate prompt';
        } catch (error) {
            console.error('Gemini API Error:', error.message);
            throw new Error(`Gemini generation failed: ${error.message}`);
        }
    }

    /**
     * Build the meta-prompt instruction for the LLM
     */
    buildMetaPrompt(modelRules, contentType, userIdea) {
        const targetModel = modelRules.model_name || 'the target AI model';
        const bestPractices = modelRules.best_practices?.join(', ') || 'standard prompt engineering practices';
        const structure = JSON.stringify(modelRules.structure || {}, null, 2);

        return `You are an expert prompt engineer. Generate an optimized prompt for ${targetModel} that will create "${contentType}" content.

User's Idea: "${userIdea}"

Apply these best practices:
${bestPractices}

Use this structure format:
${structure}

Requirements:
1. Create a complete, ready-to-use prompt
2. Follow ${targetModel}'s specific formatting and style guidelines
3. Make it clear, specific, and actionable
4. Include all necessary context and constraints
5. Return ONLY the final prompt text, no explanations

Generate the optimized prompt now:`;
    }
}

module.exports = GeminiAdapter;
