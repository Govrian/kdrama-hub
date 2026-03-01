import DramaCard from './DramaCard';

export default function DramaGrid({ dramas, onDramaSelect }) {
    if (dramas.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <p className="text-xl">No dramas found for this genre.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto pb-20">
            {dramas.map(drama => (
                <DramaCard
                    key={drama.id}
                    drama={drama}
                    onClick={onDramaSelect}
                />
            ))}
        </div>
    );
}
