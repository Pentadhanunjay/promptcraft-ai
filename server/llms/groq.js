const Groq = require('groq-sdk');

/**
 * Groq LLM Adapter (Primary Meta-Prompt Generator)
 * Uses LLaMA 3 to generate optimized prompts
 */
class GroqAdapter {
    constructor() {
        this.apiKey = process.env.GROQ_API_KEY;
        this.client = null;

        if (this.apiKey) {
            this.client = new Groq({ apiKey: this.apiKey });
        }
    }

    /**
     * Check if the adapter is configured
     */
    isAvailable() {
        return !!this.client;
    }

    /**
     * Generate an optimized prompt using Groq/LLaMA 3
     * @param {Object} modelRules - Target model's prompt engineering rules
     * @param {string} contentType - Type of content to generate
     * @param {string} userIdea - User's idea/request
     * @returns {Promise<string>} - AI-generated optimized prompt
     */
    async generatePrompt(modelRules, contentType, userIdea) {
        if (!this.isAvailable()) {
            throw new Error('Groq API key not configured');
        }

        try {
            // Build meta-prompt for the LLM
            const metaPrompt = this.buildMetaPrompt(modelRules, contentType, userIdea);

            // Call Groq API
            const completion = await this.client.chat.completions.create({
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert prompt engineer. Your job is to create optimized, high-quality prompts for various AI models based on their specific best practices and structures.'
                    },
                    {
                        role: 'user',
                        content: metaPrompt
                    }
                ],
                model: 'llama-3.3-70b-versatile', // LLaMA 3.3 model
                temperature: 0.7,
                max_tokens: 1024,
            });

            return completion.choices[0]?.message?.content || 'Failed to generate prompt';
        } catch (error) {
            console.error('Groq API Error:', error.message);
            throw new Error(`Groq generation failed: ${error.message}`);
        }
    }

    /**
     * Build the meta-prompt instruction for the LLM
     */
    buildMetaPrompt(modelRules, contentType, userIdea) {
        const targetModel = modelRules.model_name || 'the target AI model';
        const bestPractices = modelRules.best_practices?.join(', ') || 'standard prompt engineering practices';
        const structure = JSON.stringify(modelRules.structure || {}, null, 2);

        return `Generate an optimized prompt for ${targetModel} that will create "${contentType}" content.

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

module.exports = GroqAdapter;
