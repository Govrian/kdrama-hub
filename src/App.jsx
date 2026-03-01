import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import GenreFilter from './components/GenreFilter';
import DramaGrid from './components/DramaGrid';
import DramaModal from './components/DramaModal';
import { getPopularKDramas, searchKDramas, UI_GENRES } from './api/tmdb';
import BackToTop from './components/BackToTop';
import { Loader2 } from 'lucide-react';

function App() {
    const [dramas, setDramas] = useState([]);
    const [selectedGenre, setSelectedGenre] = useState('All');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDrama, setSelectedDrama] = useState(null);
    const [sortBy, setSortBy] = useState('popularity.desc');

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');

    // Navigation View State
    const [currentView, setCurrentView] = useState('home'); // 'home' | 'mylist'

    // My List State (LocalStorage)
    const [myList, setMyList] = useState(() => {
        const saved = localStorage.getItem('kdrama_mylist');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('kdrama_mylist', JSON.stringify(myList));
    }, [myList]);

    // Pagination & Infinite Scroll State
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const observer = useRef();
    const lastElementRef = useCallback(node => {
        if (isLoading || loadingMore || debouncedQuery !== '') return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [isLoading, loadingMore, hasMore, debouncedQuery]);

    // Debounce the search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                let data = [];
                if (debouncedQuery.trim() !== '') {
                    data = await searchKDramas(debouncedQuery);
                    setSelectedGenre('All');
                    setDramas(data);
                } else {
                    setPage(1);
                    data = await getPopularKDramas(1, sortBy);
                    setDramas(data);
                    setHasMore(data.length > 0);
                }
                setError(null);
            } catch (err) {
                setError('Failed to fetch dramas. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [debouncedQuery, sortBy]);

    useEffect(() => {
        if (page === 1 || debouncedQuery.trim() !== '') return;

        const fetchMoreData = async () => {
            try {
                setLoadingMore(true);
                const newData = await getPopularKDramas(page, sortBy);

                // Filter out absolute duplicates just in case API returns overlapping items across pages
                setDramas(prev => {
                    const existingIds = new Set(prev.map(d => d.id));
                    const uniqueNewData = newData.filter(d => !existingIds.has(d.id));
                    return [...prev, ...uniqueNewData];
                });

                if (newData.length === 0 || page >= 20) {
                    setHasMore(false);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingMore(false);
            }
        };

        fetchMoreData();
    }, [page, debouncedQuery, sortBy]);

    const filteredDramas = useMemo(() => {
        if (currentView === 'mylist') {
            return myList; // Directly render the saved drama objects
        }
        if (selectedGenre === 'All') return dramas;
        return dramas.filter(drama => drama.genres.includes(selectedGenre));
    }, [dramas, selectedGenre, currentView, myList]);

    const handleAddToList = (drama) => {
        setMyList(prev => {
            if (prev.find(d => d.id === drama.id)) {
                return prev.filter(d => d.id !== drama.id);
            }
            return [drama, ...prev];
        });
    };

    // Compute featured dramas (top 5) if we are NOT searching
    const featuredDramas = (dramas.length > 0 && debouncedQuery === '') ? dramas.slice(0, 5) : [];

    if (error) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-red-500">
                <p className="text-xl font-semibold">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950">
            <Navbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                currentView={currentView}
                setCurrentView={setCurrentView}
            />

            {isLoading && currentView === 'home' ? (
                <div className="min-h-screen flex items-center justify-center">
                    <Loader2 className="w-12 h-12 text-brand-500 animate-spin" />
                </div>
            ) : (
                <main>
                    {/* Only show Hero/Genres if NOT searching and NOT in My List */}
                    {debouncedQuery === '' && currentView === 'home' ? (
                        <>
                            <HeroBanner
                                featured={featuredDramas}
                                onDetailsClick={setSelectedDrama}
                                onAddToList={handleAddToList}
                                myList={myList}
                            />

                            <div className="relative z-10 -mt-32 lg:-mt-48 pt-32 lg:pt-48 pb-4 pointer-events-none">
                                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-transparent pointer-events-none" />
                                <div className="relative z-10 pointer-events-auto">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 md:px-8 lg:px-12 max-w-7xl mx-auto mb-2 gap-4">
                                        <h2 className="text-2xl font-bold text-slate-100">
                                            Explore by Genre
                                        </h2>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-slate-400 whitespace-nowrap">Sort By:</span>
                                            <select
                                                value={sortBy}
                                                onChange={(e) => setSortBy(e.target.value)}
                                                className="bg-zinc-800 border border-zinc-700 text-slate-200 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block px-3 py-1.5 outline-none cursor-pointer hover:bg-zinc-700 transition-colors shadow-sm"
                                            >
                                                <option value="popularity.desc">Most Popular</option>
                                                <option value="vote_average.desc">Top Rated</option>
                                                <option value="first_air_date.desc">Newest Releases</option>
                                                <option value="first_air_date.asc">Oldest Releases</option>
                                            </select>
                                        </div>
                                    </div>
                                    <GenreFilter
                                        genres={UI_GENRES}
                                        selectedGenre={selectedGenre}
                                        onSelect={setSelectedGenre}
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="pt-28 pb-8 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto">
                            <h2 className="text-3xl font-bold text-slate-100">
                                {currentView === 'mylist' ? 'My List' : (
                                    <>Search Results for <span className="text-brand-400">"{debouncedQuery}"</span></>
                                )}
                            </h2>
                            <p className="text-slate-400 mt-2">
                                {currentView === 'mylist' ? `${myList.length} titles saved` : `Found ${filteredDramas.length} K-Dramas`}
                            </p>
                        </div>
                    )}

                    <div className={debouncedQuery === '' && currentView === 'home' ? "relative z-10 mt-4" : "mt-2"}>
                        <DramaGrid
                            dramas={filteredDramas}
                            onDramaSelect={setSelectedDrama}
                        />

                        {/* Intersection Observer Target for Infinite Scroll */}
                        {debouncedQuery === '' && currentView === 'home' && (
                            <div ref={lastElementRef} className="w-full flex justify-center py-8">
                                {loadingMore && <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />}
                                {!hasMore && !loadingMore && dramas.length > 0 && (
                                    <p className="text-slate-500 text-sm">You've reached the end of the catalog.</p>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            )}

            <DramaModal
                drama={selectedDrama}
                onClose={() => setSelectedDrama(null)}
                onDramaSelect={setSelectedDrama}
                onAddToList={handleAddToList}
                isInList={myList.some(d => d.id === selectedDrama?.id)}
            />

            <BackToTop />
        </div>
    );
}

export default App;
