const { HfInference } = require('@huggingface/inference');

/**
 * Hugging Face LLM Adapter (Fallback Meta-Prompt Generator)
 * Uses Hugging Face Inference API to generate optimized prompts
 */
class HuggingFaceAdapter {
    constructor() {
        this.apiKey = process.env.HUGGINGFACE_API_KEY;
        this.client = null;

        if (this.apiKey) {
            this.client = new HfInference(this.apiKey);
        }
    }

    /**
     * Check if the adapter is configured
     */
    isAvailable() {
        return !!this.client;
    }

    /**
     * Generate an optimized prompt using Hugging Face
     * @param {Object} modelRules - Target model's prompt engineering rules
     * @param {string} contentType - Type of content to generate
     * @param {string} userIdea - User's idea/request
     * @returns {Promise<string>} - AI-generated optimized prompt
     */
    async generatePrompt(modelRules, contentType, userIdea) {
        if (!this.isAvailable()) {
            throw new Error('Hugging Face API key not configured');
        }

        try {
            // Build meta-prompt for the LLM
            const metaPrompt = this.buildMetaPrompt(modelRules, contentType, userIdea);

            // Call Hugging Face Inference API
            // Using Meta-Llama-3-8B-Instruct via chat completion
            const response = await this.client.chatCompletion({
                model: 'meta-llama/Meta-Llama-3-8B-Instruct',
                messages: [
                    {
                        role: 'user',
                        content: metaPrompt
                    }
                ],
                max_tokens: 1024,
                temperature: 0.7
            });

            return response.choices[0]?.message?.content || 'Failed to generate prompt';
        } catch (error) {
            console.error('Hugging Face API Error:', error.message);
            throw new Error(`Hugging Face generation failed: ${error.message}`);
        }
    }

    /**
     * Build the meta-prompt instruction for the LLM
     */
    buildMetaPrompt(modelRules, contentType, userIdea) {
        const targetModel = modelRules.model_name || 'the target AI model';
        const bestPractices = modelRules.best_practices?.join(', ') || 'standard prompt engineering practices';
        const structure = JSON.stringify(modelRules.structure || {}, null, 2);

        return `[INST] You are an expert prompt engineer. Generate an optimized prompt for ${targetModel} that will create "${contentType}" content.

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

Generate the optimized prompt now: [/INST]`;
    }
}

module.exports = HuggingFaceAdapter;
