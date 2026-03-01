import { Star, Play } from 'lucide-react';

export default function DramaCard({ drama, onClick }) {
    return (
        <div
            className="group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl hover:shadow-brand-500/20 bg-zinc-900"
            onClick={() => onClick(drama)}
        >
            <div className="aspect-[2/3] w-full relative">
                <img
                    src={drama.posterUrl}
                    alt={drama.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 pb-[84px]">
                    <p className="text-slate-300 text-sm line-clamp-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        {drama.synopsis}
                    </p>
                </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-transparent transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                <h3 className="text-lg font-bold text-slate-50 truncate">{drama.title}</h3>
                <div className="flex items-center justify-between text-sm mt-1">
                    <span className="text-slate-300 font-medium">{drama.year}</span>
                    <div className="flex items-center gap-1 text-brand-400">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-semibold">{drama.rating}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
