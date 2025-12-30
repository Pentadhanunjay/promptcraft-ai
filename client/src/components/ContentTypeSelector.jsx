import React from 'react';

const contentTypes = [
    'Text (Blog, Email)',
    'Image Prompt',
    'Code Generation',
    'Summary',
    'Creative Writing'
];

const ContentTypeSelector = ({ selectedType, onSelect }) => {
    return (
        <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-200">2. Select Content Type</h2>
            <div className="flex flex-wrap gap-3">
                {contentTypes.map((type) => (
                    <button
                        key={type}
                        onClick={() => onSelect(type)}
                        className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300
              ${selectedType === type
                                ? 'bg-white text-dark shadow-white/20 shadow-lg'
                                : 'glass text-gray-300 hover:bg-white/10'
                            }`}
                    >
                        {type}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ContentTypeSelector;
