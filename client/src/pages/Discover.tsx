import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Compass, Share2, Copy, Check, Filter, Sparkles, Loader2, Info } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { searchApi } from '@/api/search';
import { Button } from '@/components/solar/Button';
import { getDestinationIcon, formatRelativeTime, cx } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import FeatureDivider from '@/components/solar/ui/FeatureDivider';

export default function Discover() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const effectiveQuery = debouncedQuery.length >= 2 ? debouncedQuery : 'popular travel destinations';

  const { data: discoverData, isLoading, isError, error } = useQuery({
    queryKey: ['discover', effectiveQuery],
    queryFn: () => searchApi.discoverTrips(effectiveQuery, 12),
    staleTime: 1000 * 60 * 5,
  });

  const copyTripMutation = useMutation({
    mutationFn: (id: string) => searchApi.copyTrip(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      setTimeout(() => navigate('/dashboard'), 1500);
    },
  });

  const handleCopy = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setCopiedId(id);
    copyTripMutation.mutate(id);

    setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-32 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-orange-50/40 to-transparent pointer-events-none -z-10" />
      <div className="absolute top-1/2 right-0 opacity-[0.015] pointer-events-none -z-10 translate-x-1/4">
        <Compass className="w-[1000px] h-[1000px] text-black" />
      </div>

      <main className="max-w-6xl mx-auto px-6 pt-32 sm:pt-48">
        {/* Header & Search */}
        <div className="flex flex-col items-center text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 border border-orange-200 text-orange-700 text-[10px] font-bold uppercase tracking-wider mb-8">
              <Sparkles className="w-3 h-3" />
              Satellite Intelligence Feed
            </div>
            <h1 className="text-5xl sm:text-[80px] font-semibold tracking-tighter text-gray-900 leading-[0.95] mb-10">
              Discover <br />
              <span className="text-orange-600">Inspiration</span>
            </h1>
            <p className="text-xl text-gray-500 font-light leading-relaxed max-w-2xl mx-auto mb-12">
              Explore intelligent itineraries planned by semantic search across thousands of destinations. Tap into global travel intelligence and replicate missions.
            </p>

            <div className="relative w-full max-w-2xl mx-auto group">
              <div className="absolute inset-0 bg-orange-500/10 blur-2xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-300 group-focus-within:text-orange-500 transition-colors" />
                <input
                  type="text"
                  placeholder="e.g. 'adventure trip in the mountains' or 'romantic getaway'"
                  className="w-full pl-16 pr-6 py-6 bg-white border border-gray-100 rounded-[32px] shadow-2xl shadow-black/5 focus:outline-none focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 transition-all text-lg font-medium"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </motion.div>
        </div>

        <FeatureDivider className="mb-24 opacity-40" />

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 rounded-[32px] bg-white border border-gray-100 animate-pulse outline-none" />
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="flex flex-col items-center justify-center p-20 bg-red-50 rounded-[40px] border border-red-100 text-center">
            <div className="w-20 h-20 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-8">
              <Share2 className="w-10 h-10" />
            </div>
            <h3 className="text-3xl font-semibold text-gray-900 mb-4">Sync Failure</h3>
            <p className="text-gray-500 max-w-md font-light text-lg italic leading-relaxed">
              {error?.message || 'The satellite link was severed. Please check your encryption protocols or retry.'}
            </p>
          </div>
        )}

        {/* No Results */}
        {!isLoading && !isError && discoverData?.length === 0 && (
          <div className="flex flex-col items-center justify-center p-24 text-center">
            <div className="w-24 h-24 rounded-full bg-gray-50 text-gray-300 flex items-center justify-center mb-10 border border-gray-100">
              <Search className="w-10 h-10" />
            </div>
            <h3 className="text-3xl font-semibold text-gray-900 mb-4 tracking-tight">Zero Matches Found</h3>
            <p className="text-gray-400 font-light text-lg max-w-md">Try broader search parameters or check your destination spelling.</p>
          </div>
        )}

        {/* Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {!isLoading && discoverData && discoverData.map((trip, idx) => (
            <motion.div
              key={trip._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="group relative"
            >
              <div
                className={cx(
                  "relative z-10 mt-0 block h-full w-full overflow-hidden",
                  "transition-all duration-500 ease-[0.16, 1, 0.3, 1]",
                  "rounded-[40px] bg-white px-8 py-10 shadow-2xl shadow-black/5 hover:shadow-orange-500/10 border border-transparent hover:border-gray-100"
                )}
              >
                <div className="flex justify-between items-start mb-10">
                  <div className="text-4xl filter grayscale group-hover:grayscale-0 transition-all duration-700 transform group-hover:scale-110">
                    {getDestinationIcon(trip.destination)}
                  </div>
                  {trip.score && (
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] font-bold uppercase tracking-widest">
                      <Filter className="w-3 h-3" /> {(trip.score * 100).toFixed(0)}% Match
                    </div>
                  )}
                </div>

                <div className="flex-1 mb-10">
                  <h2 className="text-3xl font-semibold text-gray-900 mb-4 group-hover:text-orange-600 transition-colors leading-tight tracking-tight">
                    {trip.destination}
                  </h2>
                  <p className="text-gray-400 text-sm font-medium uppercase tracking-widest mb-6 border-l-2 border-gray-100 pl-4">
                    {trip.days} Day Mission
                  </p>
                  <p className="text-gray-500 text-base font-light leading-relaxed line-clamp-3">
                    {trip.itinerarySummary || "An exclusive autonomous itinerary awaits. Deploy to your dashboard to unlock full mission details."}
                  </p>
                </div>

                <div className="pt-8 border-t border-gray-50 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">
                    {formatRelativeTime(trip.createdAt)}
                  </span>
                  <Button
                    variant={copiedId === trip._id ? "secondary" : "primary"}
                    onClick={(e) => handleCopy(e, trip._id)}
                    disabled={copiedId === trip._id || copyTripMutation.isPending}
                    className="h-12 px-6 rounded-2xl flex items-center gap-2 font-bold uppercase tracking-widest text-[11px] shadow-lg shadow-black/5 border-b-2"
                  >
                    {copiedId === trip._id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        {copyTripMutation.isPending ? "Syncing..." : "Copied"}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Replicate Mission
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      <div className="mx-auto max-w-6xl py-20 mt-20 border-t border-gray-100/50 flex flex-col items-center justify-center text-center">
        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mb-6 shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
        <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.3em]">End of Satellite Intelligence Stream</p>
      </div>
    </div>
  );
}
