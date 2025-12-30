import React from 'react';

const models = [
    { id: 'ChatGPT', name: 'ChatGPT', color: 'from-green-400 to-emerald-600' },
    { id: 'Gemini', name: 'Gemini', color: 'from-blue-400 to-indigo-600' },
    { id: 'Claude', name: 'Claude', color: 'from-orange-300 to-red-500' },
];

const ModelSelector = ({ selectedModel, onSelect }) => {
    return (
        <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-200">1. Select AI Model</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {models.map((model) => (
                    <button
                        key={model.id}
                        onClick={() => onSelect(model.id)}
                        className={`p-4 rounded-xl border transition-all duration-300 flex flex-col items-center gap-2
              ${selectedModel === model.id
                                ? `bg-gradient-to-br ${model.color} border-transparent scale-105 shadow-lg`
                                : 'glass border-white/10 hover:bg-white/5'
                            }`}
                    >
                        <span className="font-bold text-lg">{model.name}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ModelSelector;
