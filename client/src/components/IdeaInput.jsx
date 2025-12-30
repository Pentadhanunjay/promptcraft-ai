import React, { useState } from 'react';

const models = [
  { id: 'ChatGPT', name: 'ChatGPT' },
  { id: 'Gemini', name: 'Gemini' },
  { id: 'Claude', name: 'Claude' },
];

const contentTypes = [
  'Text',
  'Code',
  'Image',
  'Video',
  'Audio'
];

const IdeaInput = ({ value, onChange, selectedModel, onModelSelect, selectedType, onTypeSelect }) => {
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [showTypeMenu, setShowTypeMenu] = useState(false);

  return (
    <div className="mb-6 relative group">
      <div className="glass rounded-2xl p-4 transition-all duration-300 focus-within:ring-2 focus-within:ring-primary/50">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Describe your idea here... (e.g., 'A futuristic city on Mars')"
          className="w-full h-32 bg-transparent border-none focus:ring-0 text-slate-800 placeholder-slate-400 text-lg resize-none mb-12"
        />

        {/* Toolbar */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Attachment Button */}
            <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors text-slate-500 hover:text-slate-800">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>

            {/* Separator */}
            <div className="h-6 w-px bg-slate-200"></div>

            {/* Model Selector */}
            <div className="relative">
              <button
                onClick={() => { setShowModelMenu(!showModelMenu); setShowTypeMenu(false); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-medium text-slate-700 transition-colors"
                title="Select AI Model"
              >
                <span className="text-slate-500">Model:</span>
                <span className="text-primary">{selectedModel}</span>
              </button>

              {showModelMenu && (
                <div className="absolute bottom-full left-0 mb-2 w-40 glass rounded-xl overflow-hidden shadow-2xl z-20 flex flex-col p-1 animate-fade-in">
                  {models.map(m => (
                    <button
                      key={m.id}
                      onClick={() => { onModelSelect(m.id); setShowModelMenu(false); }}
                      className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedModel === m.id ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Type Selector */}
            <div className="relative">
              <button
                onClick={() => { setShowTypeMenu(!showTypeMenu); setShowModelMenu(false); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-medium text-slate-700 transition-colors"
                title="Select Content Type"
              >
                <span className="text-slate-500">Type:</span>
                <span className="text-secondary">{selectedType.split(' ')[0]}</span>
              </button>

              {showTypeMenu && (
                <div className="absolute bottom-full left-0 mb-2 w-48 glass rounded-xl overflow-hidden shadow-2xl z-20 flex flex-col p-1 animate-fade-in">
                  {contentTypes.map(t => (
                    <button
                      key={t}
                      onClick={() => { onTypeSelect(t); setShowTypeMenu(false); }}
                      className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedType.includes(t) ? 'bg-secondary/10 text-secondary' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="text-xs text-slate-400 font-mono">
            {value.length} chars
          </div>
        </div>
      </div>
    </div>
  );
};

export default IdeaInput;
