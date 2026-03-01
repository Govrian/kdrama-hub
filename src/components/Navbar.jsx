import { Search, Bell, User, X } from 'lucide-react';

export default function Navbar({ searchQuery, onSearchChange, currentView, setCurrentView }) {
    return (
        <nav className="fixed top-0 w-full z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-2">
                        <span
                            onClick={() => setCurrentView('home')}
                            className="text-2xl font-bold bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent cursor-pointer"
                        >
                            KDramaHub
                        </span>
                    </div>
                    <div className="hidden md:flex items-center space-x-8">
                        <button
                            onClick={() => setCurrentView('home')}
                            className={`transition-colors font-medium ${currentView === 'home' ? 'text-brand-400' : 'text-slate-200 hover:text-brand-400'}`}
                        >
                            Home
                        </button>
                        <a href="#" className="text-slate-400 hover:text-brand-400 transition-colors">TV Shows</a>
                        <a href="#" className="text-slate-400 hover:text-brand-400 transition-colors">Movies</a>
                        <button
                            onClick={() => setCurrentView('mylist')}
                            className={`transition-colors font-medium ${currentView === 'mylist' ? 'text-brand-400' : 'text-slate-400 hover:text-brand-400'}`}
                        >
                            My List
                        </button>
                    </div>
                    <div className="flex items-center gap-4 text-slate-300">
                        <div className="relative group hidden sm:block">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="w-4 h-4 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
                            </div>
                            <input
                                type="text"
                                value={searchQuery || ''}
                                onChange={(e) => onSearchChange(e.target.value)}
                                placeholder="Search K-Dramas..."
                                className="bg-zinc-900/50 border border-zinc-800 rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-500 focus:bg-zinc-900 transition-all w-48 lg:w-64 placeholder:text-zinc-500"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => onSearchChange('')}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                        </div>
                        <button className="p-2 hover:bg-zinc-800 rounded-full transition-colors hidden sm:block">
                            <Bell className="w-5 h-5" />
                        </button>
                        <button className="p-1 border border-zinc-800 rounded-full hover:border-brand-500 transition-colors">
                            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
                                <User className="w-5 h-5" />
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
