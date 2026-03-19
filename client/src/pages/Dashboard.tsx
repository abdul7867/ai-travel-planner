import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, MapPin, Calendar, ArrowRight, Loader2, Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import { tripsApi } from '@/api/trips';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/solar/Button';
import { getDestinationIcon, formatRelativeTime, cx } from '@/lib/utils';
import FeatureDivider from '@/components/solar/ui/FeatureDivider';
import type { Trip } from '@/types';

export default function Dashboard() {
  const { user } = useAuthStore();

  const { data: trips, isLoading, isError } = useQuery<Trip[]>({
    queryKey: ['trips'],
    queryFn: tripsApi.getAll,
  });

  return (
    <div className="min-h-screen bg-gray-50/50 pb-32">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-orange-50/50 to-transparent pointer-events-none -z-10" />

      <main className="max-w-6xl mx-auto px-6 pt-32 sm:pt-40">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 border border-orange-200 text-orange-700 text-[10px] font-bold uppercase tracking-wider mb-6">
              <Compass className="w-3 h-3" />
              Traveler Workspace
            </div>
            <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-gray-900 leading-[1.1]">
              Welcome back, <span className="text-orange-600">{user?.name?.split(' ')[0]}</span>
            </h1>
            <p className="mt-6 text-lg text-gray-600 font-light leading-relaxed">
              Orchestrate your next journey. Here you'll find all your AI-crafted itineraries and upcoming departures.
            </p>
          </motion.div>

          <Link to="/create">
            <Button variant="primary" className="h-14 px-8 rounded-lg shadow-xl shadow-orange-500/20 flex items-center gap-3 text-lg font-semibold border-b-2 border-orange-700 transition-transform hover:scale-[1.02] active:scale-[0.98]">
              <Plus className="w-5 h-5" />
              Plan New Trip
            </Button>
          </Link>
        </div>

        <FeatureDivider className="mb-20 opacity-50" />

        {/* Status Indicators / Stats (Optional but fits Solar style) */}
        {!isLoading && !isError && trips && trips.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-20">
            {[
              { label: "Total Voyages", value: trips.length },
              { label: "Active Plans", value: trips.filter(t => t.status === 'active').length },
              { label: "Completed", value: trips.filter(t => t.status === 'completed').length },
              { label: "Drafts", value: trips.filter(t => t.status === 'draft').length }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="text-3xl font-semibold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-xs font-medium text-gray-400 uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Main Content Area */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-gray-200 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center p-20 bg-red-50 rounded-3xl border border-red-100 text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">Sync Connection Lost</h3>
            <p className="text-gray-600 max-w-md">We couldn't reach the satellite servers to fetch your itineraries. Please check your connection.</p>
          </div>
        ) : !trips || trips.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-24 bg-white rounded-3xl border border-gray-100 shadow-2xl shadow-black/5 text-center relative overflow-hidden">
            <div className="absolute -top-10 -right-10 opacity-[0.03]">
              <Compass className="w-80 h-80" />
            </div>
            <div className="w-20 h-20 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-8 ring-1 ring-orange-100">
              <MapPin className="w-10 h-10" />
            </div>
            <h3 className="text-3xl font-semibold text-gray-900 mb-4">A blank canvas awaits.</h3>
            <p className="text-lg text-gray-500 font-light max-w-xl mx-auto mb-10 leading-relaxed">
              The world is vast and waiting. Start by generating your first AI-curated itinerary based on your preferences.
            </p>
            <Link to="/create">
              <Button variant="secondary" className="h-14 px-10 rounded-lg flex items-center gap-3 font-semibold">
                Start Exploring <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {trips.map((trip, idx) => (
              <Link key={trip._id} to={`/trips/${trip._id}`} className="group relative">
                <div
                  className={cx(
                    "relative z-10 mt-0 block h-full w-full overflow-hidden hover:cursor-pointer",
                    "transition-all duration-300 ease-in-out",
                    "rounded-lg rounded-tr-[26px] bg-white px-6 pt-7 pb-6 shadow-[inset_0_0_0_1px] shadow-gray-200/60 before:absolute before:top-0 before:right-0 before:z-3 before:h-[30px] before:w-[30px] before:-translate-y-1/2 before:translate-x-1/2 before:rotate-45 before:bg-gray-100 before:shadow-[0_1px_0_0] before:shadow-gray-300 before:transition-all before:duration-300 before:ease-in-out before:content-[''] after:absolute after:top-0 after:right-0 after:z-2 after:size-7 after:-translate-y-2 after:translate-x-2 after:rounded-bl-lg after:border after:bg-gray-100 after:shadow-xs after:transition-all after:duration-300 after:ease-in-out after:content-[''] hover:rounded-tr-[45px] hover:before:h-[50px] hover:before:w-[50px] hover:after:h-[42px] hover:after:w-[42px] hover:after:shadow-lg hover:after:shadow-black/5 hover:shadow-xl hover:shadow-orange-500/5"
                  )}
                >
                  <div className="flex justify-between items-start mb-10">
                    <div className="relative flex items-center gap-3">
                      <div className="absolute -left-6 h-5 w-[4px] rounded-r-md bg-orange-500" />
                      <div className="text-3xl filter grayscale group-hover:grayscale-0 transition-all duration-300">
                        {getDestinationIcon(trip.destination)}
                      </div>
                    </div>
                    <div className={cx(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                      trip.status === 'active' ? "bg-orange-50 text-orange-600 border-orange-100 animate-pulse" :
                        trip.status === 'completed' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                          "bg-gray-50 text-gray-500 border-gray-100"
                    )}>
                      {trip.status === 'active' ? (
                        <span className="flex items-center gap-1.5"><Loader2 className="w-2.5 h-2.5 animate-spin" /> Live Planning</span>
                      ) : trip.status}
                    </div>
                  </div>

                  <div className="flex-1">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors leading-tight">
                      {trip.destination}
                    </h2>
                    <div className="flex items-center gap-2 text-gray-400 text-sm mb-6 font-medium tracking-tight">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{trip.days} {trip.days === 1 ? 'Day' : 'Days'} Voyage</span>
                    </div>

                    {trip.itinerarySummary ? (
                      <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed font-light">
                        {trip.itinerarySummary}
                      </p>
                    ) : (
                      <div className="text-gray-400 text-xs italic font-light">
                        Awaiting satellite analysis...
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-5 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-400 uppercase tracking-widest font-semibold">
                    <span>
                      {formatRelativeTime(trip.updatedAt)}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-orange-50 group-hover:text-orange-600 transition-all">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
