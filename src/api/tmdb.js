const API_KEY = import.meta.env.VITE_TMDB_API_KEY || 'd856e6d47de9f59bdd27928fa8a33119'; // Fallback just in case
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

// TMDB TV Genre Mapping (we will only use a subset for the UI filters)
export const TMDB_GENRES = {
    10759: "Action & Adventure",
    16: "Animation",
    35: "Comedy",
    80: "Crime",
    99: "Documentary",
    18: "Drama",
    10751: "Family",
    10762: "Kids",
    9648: "Mystery",
    10763: "News",
    10764: "Reality",
    10765: "Sci-Fi & Fantasy",
    10766: "Soap",
    10767: "Talk",
    10768: "War & Politics",
    37: "Western"
};

// Simplified UI categories we actually want to show
export const UI_GENRES = [
    "All",
    "Drama",
    "Comedy",
    "Action & Adventure",
    "Sci-Fi & Fantasy",
    "Mystery",
    "Crime"
];

// Helper to format TMDB data into our app's structure
function formatSeries(show) {
    return {
        id: show.id,
        title: show.name,
        originalTitle: show.original_name,
        year: show.first_air_date ? parseInt(show.first_air_date.substring(0, 4)) : 'N/A',
        rating: show.vote_average ? show.vote_average.toFixed(1) : 'NR',
        synopsis: show.overview || 'Synopsis not available in English.',
        // Map genre IDs to names, fallback to "Drama" if unknown
        genres: show.genre_ids ? show.genre_ids.map(id => TMDB_GENRES[id]).filter(Boolean) : ["Drama"],
        posterUrl: show.poster_path ? `${IMAGE_BASE}/w500${show.poster_path}` : 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=600&auto=format&fit=crop',
        bannerUrl: show.backdrop_path ? `${IMAGE_BASE}/original${show.backdrop_path}` : 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1925&auto=format&fit=crop',
        // Cast is empty initially, fetched on demand
        cast: []
    };
}

export async function getPopularKDramas(page = 1, sortBy = 'popularity.desc') {
    try {
        const response = await fetch(
            `${BASE_URL}/discover/tv?api_key=${API_KEY}&with_original_language=ko&with_origin_country=KR&sort_by=${sortBy}&page=${page}&without_genres=10764,10763,10767,16`
        );
        if (!response.ok) return [];
        const data = await response.json();
        return data.results.map(formatSeries);
    } catch (error) {
        console.error("TMDB Fetch Error:", error);
        return [];
    }
}

export async function getDramaDetails(seriesId) {
    try {
        // Fetch series details with credits appended
        const response = await fetch(
            `${BASE_URL}/tv/${seriesId}?api_key=${API_KEY}&append_to_response=credits`
        );
        if (!response.ok) throw new Error('Failed to fetch drama details');
        const show = await response.json();

        // Format the extended data
        const formatted = formatSeries(show);

        // Override genres with full detail objects if available
        if (show.genres) {
            formatted.genres = show.genres.map(g => g.name);
        }

        // Extract top 15 cast members
        if (show.credits?.cast) {
            formatted.cast = show.credits.cast.slice(0, 15).map(actor => ({
                name: actor.name,
                role: actor.character,
                imageUrl: actor.profile_path
                    ? `${IMAGE_BASE}/w185${actor.profile_path}`
                    : `https://ui-avatars.com/api/?name=${encodeURIComponent(actor.name)}&background=random`
            }));
        }

        return formatted;
    } catch (error) {
        console.error("TMDB Details Fetch Error:", error);
        return null;
    }
}

export async function searchKDramas(query) {
    if (!query || query.trim() === '') return [];

    try {
        // TMDB Search API is global, so we must add the language and country later, 
        // or just rely on the keyword. There is no 'discover' style strict filtering for 'search',
        // so we search for TV shows, then filter the results post-fetch to ensure they are Korean.
        const response = await fetch(
            `${BASE_URL}/search/tv?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=1`
        );
        if (!response.ok) throw new Error('Failed to search TMDB');
        const data = await response.json();

        // Strictly filter to Korean origin shows
        const koreanResults = data.results.filter(show =>
            show.origin_country?.includes('KR') || show.original_language === 'ko'
        );

        return koreanResults.map(formatSeries);
    } catch (error) {
        console.error("TMDB Search Error:", error);
        return [];
    }
}

export async function getDramaRecommendations(seriesId) {
    try {
        const response = await fetch(
            `${BASE_URL}/tv/${seriesId}/recommendations?api_key=${API_KEY}&language=en-US&page=1`
        );
        if (!response.ok) throw new Error('Failed to fetch recommendations');

        const data = await response.json();
        // Extract top 10 recommendations and map them
        // Note: recommendations might not all be Korean if TMDB's algorithm is loose,
        // so we filter them just in case.
        const koreanRecs = data.results.filter(show =>
            show.origin_country?.includes('KR') || show.original_language === 'ko'
        );

        return koreanRecs.slice(0, 10).map(formatSeries);
    } catch (error) {
        console.error("TMDB Recommendations Fetch Error:", error);
        return [];
    }
}

export async function getDramaReviews(seriesId) {
    try {
        const response = await fetch(
            `${BASE_URL}/tv/${seriesId}/reviews?api_key=${API_KEY}&language=en-US`
        );
        if (!response.ok) return null;

        const data = await response.json();
        const validReviews = data.results.filter(r => r.content.length > 50);

        if (validReviews.length === 0) return null;

        // Pick best review: target high ratings, fallback to longest content
        validReviews.sort((a, b) => {
            const ratingA = a.author_details?.rating || 0;
            const ratingB = b.author_details?.rating || 0;
            if (ratingB !== ratingA) return ratingB - ratingA;
            return b.content.length - a.content.length;
        });

        return validReviews[0];
    } catch (error) {
        console.error("TMDB Reviews Fetch Error:", error);
        return null;
    }
}
