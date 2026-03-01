export default function GenreFilter({ genres, selectedGenre, onSelect }) {
    return (
        <div className="w-full overflow-x-auto hide-scrollbar py-6">
            <div className="flex gap-3 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto">
                {genres.map(genre => {
                    const isSelected = selectedGenre === genre;
                    return (
                        <button
                            key={genre}
                            onClick={() => onSelect(genre)}
                            className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 ${isSelected
                                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25 scale-105'
                                    : 'bg-zinc-900 border border-zinc-800 text-slate-300 hover:bg-zinc-800 hover:border-zinc-700'
                                }`}
                        >
                            {genre}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
