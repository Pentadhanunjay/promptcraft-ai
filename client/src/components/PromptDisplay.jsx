import React, { useState } from 'react';

const PromptDisplay = ({ prompt, isLoading }) => {
    const [copied, setCopied] = useState(false);

    if (!prompt && !isLoading) return null;

    const copyToClipboard = () => {
        navigator.clipboard.writeText(prompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="mt-8 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-slate-800">Generated Prompt</h2>
                {prompt && (
                    <button
                        onClick={copyToClipboard}
                        className={`text-sm px-4 py-1.5 rounded-lg transition-all duration-200 font-medium flex items-center gap-2
                            ${copied
                                ? 'bg-green-100 text-green-600'
                                : 'bg-slate-200 hover:bg-slate-300 text-primary'
                            }`}
                    >
                        {copied ? (
                            <>
                                <span>Copied!</span>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </>
                        ) : (
                            <>
                                <span>Copy</span>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a8 8 0 008-8v-8a8 8 0 00-8-8h-8a8 8 0 00-8 8v8a8 8 0 008 8z" />
                                </svg>
                            </>
                        )}
                    </button>
                )}
            </div>

            <div className="glass rounded-xl p-6 min-h-[150px] relative overflow-hidden group">
                {isLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <pre className="whitespace-pre-wrap font-mono text-sm text-slate-800 leading-relaxed">
                        {prompt}
                    </pre>
                )}
            </div>
        </div>
    );
};

export default PromptDisplay;
