import React, { useState } from 'react';

const PromptHistory = ({ history, onReuse, onDelete, onClearAll }) => {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (prompt, id) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all prompt history? This action cannot be undone.')) {
      onClearAll();
    }
  };

  if (history.length === 0) {
    return (
      <div className="glass rounded-2xl p-6 h-fit">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Prompt History</h3>
        <p className="text-slate-400 text-sm text-center py-8">
          No prompts yet. Generate your first prompt to see it here!
        </p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 h-fit max-h-[calc(100vh-200px)] overflow-y-auto">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Prompt History</h3>

      <div className="space-y-3">
        {history.map((item) => (
          <div
            key={item._id || item.id}
            className="bg-slate-50 rounded-xl p-4 border border-slate-200 hover:border-primary/30 transition-all"
          >
            {/* Badges & Timestamp */}
            <div className="flex justify-between items-start mb-2">
              <div className="flex gap-2">
                <span className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary font-medium">
                  {item.targetModel || item.model}
                </span>
                <span className="text-xs px-2 py-1 rounded-md bg-secondary/10 text-secondary font-medium">
                  {item.contentType || item.type}
                </span>
                {item.metaLLM && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-200 text-slate-500 font-bold uppercase">
                    {item.metaLLM}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-400">
                {formatTimestamp(item.createdAt || item.timestamp)}
              </span>
            </div>

            {/* Idea */}
            <p className="text-sm text-slate-600 mb-2 line-clamp-2">
              {item.idea}
            </p>

            {/* Prompt Preview */}
            <p className="text-xs text-slate-500 mb-3 line-clamp-2 italic">
              "{(item.generatedPrompt || item.prompt).substring(0, 100)}..."
            </p>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => onReuse(item)}
                className="flex-1 text-xs font-bold text-primary hover:bg-primary/10 px-3 py-2 rounded-lg transition-colors"
              >
                Reuse
              </button>
              <button
                onClick={() => handleCopy(item.generatedPrompt || item.prompt, item._id || item.id)}
                className={`flex-1 text-xs font-bold px-3 py-2 rounded-lg transition-all ${copiedId === (item._id || item.id)
                  ? 'bg-green-100 text-green-600'
                  : 'text-slate-600 hover:bg-slate-200'
                  }`}
              >
                {copiedId === (item._id || item.id) ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={() => onDelete(item._id || item.id)}
                className="flex-1 text-xs font-bold text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Clear All Button */}
      <button
        onClick={handleClearAll}
        className="w-full mt-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
      >
        Clear All History
      </button>
    </div>
  );
};

export default PromptHistory;
