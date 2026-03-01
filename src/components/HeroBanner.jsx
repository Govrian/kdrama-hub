import { useState, useEffect } from 'react';
import { Play, Info, Plus, Check } from 'lucide-react';

export default function HeroBanner({ featured, onDetailsClick, onAddToList, myList }) {
    const [currentIndex, setCurrentIndex] = useState(0);

    // Auto-advance carousel
    useEffect(() => {
        if (!featured || featured.length === 0) return;

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % featured.length);
        }, 8000);

        return () => clearInterval(timer);
    }, [featured]);

    if (!featured || featured.length === 0) return <div className="h-[70vh] w-full bg-zinc-900 animate-pulse" />;

    const activeDrama = featured[currentIndex];
    const isInList = myList?.some(d => d.id === activeDrama?.id);

    return (
        <div className="relative h-[70vh] w-full bg-zinc-950 overflow-hidden">
            {/* Background Images with Crossfade */}
            {featured.map((drama, index) => (
                <div
                    key={drama.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'
                        }`}
                >
                    <img
                        src={drama.bannerUrl}
                        alt={drama.title}
                        className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/50 to-transparent pointer-events-none" />
                </div>
            ))}

            <div className="absolute bottom-0 left-0 w-full p-8 pb-32 lg:px-12 max-w-7xl mx-auto flex flex-col justify-end z-10 pointer-events-none h-full">
                <div className="relative z-10 max-w-2xl pointer-events-auto">
                    <div className="flex gap-2 mb-4">
                        {activeDrama.genres?.slice(0, 3).map((genre) => (
                            <span key={genre} className="px-3 py-1 bg-zinc-900/80 backdrop-blur-md rounded-full text-xs font-semibold text-slate-300 border border-zinc-700">
                                {genre}
                            </span>
                        ))}
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight drop-shadow-lg">
                        {activeDrama.title}
                    </h1>
                    <p className="text-slate-400 font-medium mb-4 italic text-xl drop-shadow-md">{activeDrama.originalTitle}</p>
                    <p className="text-slate-200 text-lg md:text-xl mb-8 line-clamp-3 drop-shadow-md">
                        {activeDrama.synopsis}
                    </p>
                    <div className="flex gap-4 mb-8">
                        <button
                            onClick={() => onDetailsClick(activeDrama)}
                            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-8 py-3 rounded-lg font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-brand-500/25"
                        >
                            <Info className="w-5 h-5" /> View Details
                        </button>
                        <button
                            onClick={() => onAddToList(activeDrama)}
                            className={`flex items-center gap-2 px-8 py-3 rounded-lg font-semibold transition-all hover:scale-105 active:scale-95 border ${isInList
                                    ? 'bg-zinc-800/80 text-white border-zinc-600 backdrop-blur-md hover:bg-zinc-700'
                                    : 'bg-transparent text-slate-200 border-slate-500 hover:bg-zinc-800/50 backdrop-blur-md'
                                }`}
                        >
                            {isInList ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                            {isInList ? 'In My List' : 'Add to List'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Navigation Indicators */}
            {featured.length > 1 && (
                <div className="absolute bottom-32 left-8 lg:left-12 z-20 flex gap-2 pointer-events-auto">
                    {featured.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentIndex(index)}
                            className={`h-1.5 rounded-full transition-all duration-300 ${index === currentIndex ? 'w-8 bg-brand-500' : 'w-4 bg-zinc-600 hover:bg-zinc-400'
                                }`}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
