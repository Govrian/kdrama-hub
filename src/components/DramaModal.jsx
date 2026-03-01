import { useState, useEffect, useRef } from 'react';
import { X, Play, Plus, Check, ThumbsUp, Loader2 } from 'lucide-react';
import { getDramaDetails, getDramaRecommendations, getDramaReviews } from '../api/tmdb';

export default function DramaModal({ drama, onClose, onDramaSelect, onAddToList, isInList }) {
    const [fullDrama, setFullDrama] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [review, setReview] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showAllCast, setShowAllCast] = useState(false);
    const modalRef = useRef(null);
    const recsRef = useRef(null);

    // Handle horizontal mouse-wheel scrolling for recommendations
    useEffect(() => {
        const el = recsRef.current;
        if (!el) return;
        const handleWheel = (e) => {
            if (e.deltaY !== 0) {
                e.preventDefault();
                el.scrollLeft += e.deltaY;
            }
        };
        el.addEventListener('wheel', handleWheel, { passive: false });
        return () => el.removeEventListener('wheel', handleWheel);
    }, [recommendations]);

    useEffect(() => {
        if (!drama) {
            setFullDrama(null);
            setRecommendations([]);
            setReview(null);
            setShowAllCast(false);
            return;
        }

        setFullDrama(drama);
        setRecommendations([]); // clear previous recs while loading
        setReview(null);
        setShowAllCast(false); // Reset cast expansion

        // Reset scroll position when opening a new drama
        if (modalRef.current) {
            modalRef.current.scrollTop = 0;
        }

        const fetchDetails = async () => {
            setIsLoading(true);
            const [details, recs, rev] = await Promise.all([
                getDramaDetails(drama.id),
                getDramaRecommendations(drama.id),
                getDramaReviews(drama.id)
            ]);

            if (details) setFullDrama(details);
            if (recs) setRecommendations(recs);
            if (rev) setReview(rev);

            setIsLoading(false);
        };

        fetchDetails();
    }, [drama]);

    if (!drama || !fullDrama) return null;

    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 sm:p-6 pb-20 sm:pb-6">
            <div
                className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
                onClick={onClose}
            />
            <div
                ref={modalRef}
                className="relative bg-zinc-900 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 hide-scrollbar"
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 w-10 h-10 bg-zinc-950/50 hover:bg-zinc-950 rounded-full flex items-center justify-center text-slate-300 transition-colors backdrop-blur-md"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="relative h-64 sm:h-80 w-full">
                    <img
                        src={fullDrama.bannerUrl}
                        alt={fullDrama.title}
                        className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />

                    <div className="absolute bottom-4 left-6 flex items-center gap-4 z-10">
                        <button className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors shadow-lg shadow-brand-500/25">
                            <Play className="w-5 h-5 fill-current" /> Play
                        </button>
                        <button
                            onClick={() => onAddToList(fullDrama)}
                            className={`p-2 border rounded-full transition-colors ${isInList
                                ? 'bg-zinc-100 text-zinc-900 border-zinc-100 hover:bg-white'
                                : 'border-slate-500 hover:bg-zinc-800 text-white'
                                }`}
                            title={isInList ? "Remove from My List" : "Add to My List"}
                        >
                            {isInList ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </button>
                        <button className="p-2 border border-slate-500 rounded-full hover:bg-zinc-800 transition-colors text-white">
                            <ThumbsUp className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="text-green-400 font-semibold">{getMatchScore(fullDrama.rating)}</span>
                        <span className="text-slate-300">{fullDrama.year}</span>
                        <span className="px-2 py-0.5 border border-slate-600 rounded text-xs text-slate-300 group">HD</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Info & Recommendations */}
                        <div className="lg:col-span-2">
                            <h2 className="text-3xl font-bold mb-2 space-x-3">
                                <span>{fullDrama.title}</span>
                                {isLoading && <Loader2 className="w-5 h-5 inline animate-spin text-brand-500" />}
                            </h2>
                            <p className="text-slate-400 font-medium mb-6 italic">{fullDrama.originalTitle}</p>
                            <p className="text-slate-200 leading-relaxed text-lg mb-8">
                                {fullDrama.synopsis}
                            </p>

                            {/* Featured Review */}
                            {review && (
                                <div className="mb-8 bg-zinc-800/50 rounded-xl p-5 border border-zinc-700/50 relative group">
                                    <div className="absolute -top-3 -left-2 text-5xl text-brand-500/20 font-serif md:-left-4">"</div>
                                    <h3 className="text-sm font-semibold text-brand-400 mb-3 flex items-center gap-2 relative z-10">
                                        Why Viewers Love It
                                        {review.author_details?.rating && (
                                            <span className="bg-brand-500/10 text-brand-300 border border-brand-500/20 px-2 py-0.5 rounded text-xs">
                                                ★ {review.author_details.rating}/10
                                            </span>
                                        )}
                                    </h3>
                                    <p className="text-slate-300 text-sm leading-relaxed italic line-clamp-4 relative z-10">
                                        "{review.content}"
                                    </p>
                                    <div className="mt-4 text-xs text-slate-500 text-right font-medium relative z-10">
                                        — {review.author}
                                    </div>
                                </div>
                            )}

                            {/* Recommendations directly underneath synopsis/review */}
                            {recommendations.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-zinc-800">
                                    <span className="text-slate-500 block text-sm mb-4">You Might Also Like</span>
                                    <div ref={recsRef} className="flex overflow-x-auto hide-scrollbar gap-4 pb-4">
                                        {recommendations.map(rec => (
                                            <div
                                                key={rec.id}
                                                className="flex-none w-32 sm:w-40 cursor-pointer group"
                                                onClick={() => onDramaSelect(rec)}
                                            >
                                                <div className="relative aspect-[2/3] rounded-lg overflow-hidden border border-zinc-700 mb-2">
                                                    <img
                                                        src={rec.posterUrl}
                                                        alt={rec.title}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                    />
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                        <Play className="w-8 h-8 text-white drop-shadow-lg" />
                                                    </div>
                                                </div>
                                                <p className="text-sm font-medium text-slate-200 line-clamp-2 group-hover:text-brand-400 transition-colors">
                                                    {rec.title}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar: Genres & Cast */}
                        <div className="space-y-8 lg:border-l lg:border-zinc-800 lg:pl-8">
                            <div>
                                <span className="text-slate-500 block text-sm mb-2">Genres</span>
                                <div className="flex flex-wrap gap-2">
                                    {fullDrama.genres.map(g => (
                                        <span key={g} className="text-sm text-slate-200 hover:underline cursor-pointer">{g}</span>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <span className="text-slate-500 block text-sm mb-4">Cast</span>
                                <div className="flex flex-col gap-4 pr-2">
                                    {fullDrama.cast.length > 0 ? (
                                        <>
                                            {(showAllCast ? fullDrama.cast : fullDrama.cast.slice(0, 5)).map(c => (
                                                <div key={c.name} className="flex items-center gap-3 w-full">
                                                    <img src={c.imageUrl} alt={c.name} className="w-12 h-12 rounded-full object-cover bg-zinc-800 shadow-md border border-zinc-700 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-slate-200 font-medium text-sm truncate">{c.name}</p>
                                                        <p className="text-slate-500 text-xs truncate mt-0.5">{c.role}</p>
                                                    </div>
                                                </div>
                                            ))}
                                            {fullDrama.cast.length > 5 && (
                                                <button
                                                    onClick={() => setShowAllCast(!showAllCast)}
                                                    className="text-brand-400 hover:text-brand-300 transition-colors text-sm font-medium mt-2 self-start"
                                                >
                                                    {showAllCast ? 'Show Less' : 'Show More...'}
                                                </button>
                                            )}
                                        </>
                                    ) : (
                                        <p className="text-slate-500 italic text-sm">Loading cast...</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function getMatchScore(rating) {
    if (rating === 'NR') return 'Score NR';
    return `${Math.round(rating * 10)}% Match`;
}
