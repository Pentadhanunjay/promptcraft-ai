import React from 'react';

const Header = ({ isLoggedIn, user, onLoginClick, onSignupClick, onLogout, healthStatus }) => {
    return (
        <header className="p-6 flex justify-between items-center glass rounded-b-2xl mb-8">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                    <img src="/logo2.png" alt="PromptCraft AI Logo" className="w-10 h-10 object-contain" />
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">
                        PromptCraft AI
                    </h1>
                </div>

                {/* Status Indicators */}
                <div className="hidden md:flex items-center gap-4 px-4 py-1.5 bg-white/50 rounded-full border border-slate-200 text-[10px] font-bold tracking-wider">
                    <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${healthStatus?.database === 'connected' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'} animate-pulse`}></div>
                        <span className="text-slate-500">DB</span>
                    </div>
                    {healthStatus?.llmProviders?.map(p => (
                        <div key={p.name} className="flex items-center gap-1.5">
                            <div className={`w-2 h-2 rounded-full ${p.available ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'} ${p.available ? '' : 'animate-pulse'}`}></div>
                            <span className="text-slate-500">{p.name.split(' ')[0].toUpperCase()}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center gap-4">
                {isLoggedIn ? (
                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                            <span className="text-xs font-bold text-slate-800">{user?.username || 'User'}</span>
                            <span className="text-[10px] text-slate-400">{user?.email}</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary p-[2px]">
                            <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'Felix'}`} alt="User" />
                            </div>
                        </div>
                        <button
                            onClick={onLogout}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold px-3 py-2 rounded-lg transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                ) : (
                    <>
                        <button
                            onClick={onLoginClick}
                            className="text-sm font-bold text-slate-600 hover:text-primary transition-colors px-4 py-2"
                        >
                            Log in
                        </button>
                        <button
                            onClick={onSignupClick}
                            className="text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 px-5 py-2.5 rounded-xl transition-all shadow-lg hover:shadow-slate-900/20"
                        >
                            Sign up
                        </button>
                    </>
                )}
            </div>
        </header>
    );
};

export default Header;
