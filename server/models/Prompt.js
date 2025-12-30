const mongoose = require('mongoose');

/**
 * Prompt Schema
 * Stores generated prompt history with metadata
 */
const promptSchema = new mongoose.Schema({
    idea: {
        type: String,
        required: true,
        trim: true
    },
    generatedPrompt: {
        type: String,
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    targetModel: {
        type: String,
        required: true,
        enum: ['ChatGPT', 'Gemini', 'Claude']
    },
    contentType: {
        type: String,
        required: true,
        enum: ['Text', 'Code', 'Image', 'Video', 'Audio']
    },
    metaLLM: {
        type: String,
        required: true,
        description: 'Which LLM was used to generate this prompt (Groq, Gemini, Hugging Face)'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
promptSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Prompt', promptSchema);
