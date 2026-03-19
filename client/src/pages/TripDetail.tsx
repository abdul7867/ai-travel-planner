import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Sparkles, Clock, Trash2, ChevronLeft, Map, Share2, Loader2, Compass, Layers, Zap } from 'lucide-react';
import { tripsApi } from '@/api/trips';
import { Button } from '@/components/solar/Button';
import { SolarMark } from '@/components/solar/SolarMark';
import FeatureDivider from '@/components/solar/ui/FeatureDivider';
import { getDestinationIcon, formatRelativeTime, cx } from '@/lib/utils';
import type { JobStatus, Trip } from '@/types';

export default function TripDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [activeJobId, setActiveJobId] = useState<string | null>(
    () => (location.state as any)?.initialJobId ?? localStorage.getItem(`trip_job_${id}`)
  );

  useEffect(() => {
    if (activeJobId) {
      localStorage.setItem(`trip_job_${id}`, activeJobId);
    }
  }, [activeJobId, id]);

  const { data: trip, isLoading: isTripLoading, error } = useQuery<Trip>({
    queryKey: ['trip', id],
    queryFn: () => tripsApi.getById(id!),
    enabled: !!id,
    refetchInterval: activeJobId ? 5000 : false,
  });

  const { data: jobStatus } = useQuery<JobStatus>({
    queryKey: ['job', activeJobId],
    queryFn: () => tripsApi.checkJobStatus(id!, activeJobId!),
    enabled: !!activeJobId && !!id,
    refetchInterval: (query) => {
      const state = query.state.data?.state;
      return state === 'waiting' || state === 'active' ? 2000 : false;
    },
  });

  useEffect(() => {
    if (jobStatus) {
      if (jobStatus.state === 'completed') {
        setActiveJobId(null);
        localStorage.removeItem(`trip_job_${id}`);
        queryClient.invalidateQueries({ queryKey: ['trip', id] });
      } else if (jobStatus.state === 'failed') {
        setActiveJobId(null);
        localStorage.removeItem(`trip_job_${id}`);
        alert('Nexus Sync Failed: AI provider timed out. Retrying recommended.');
      }
    }
  }, [jobStatus, queryClient, id]);

  const generateMutation = useMutation({
    mutationFn: () => tripsApi.generateItinerary(id!),
    onSuccess: (data) => {
      setActiveJobId(data.jobId);
      localStorage.setItem(`trip_job_${id}`, data.jobId);
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Nexus Sync Initialization Failed.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => tripsApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      navigate('/dashboard');
    },
  });

  const isGenerating = !!activeJobId || jobStatus?.state === 'active' || jobStatus?.state === 'waiting' || generateMutation.isPending;

  if (isTripLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Compass className="w-12 h-12 text-orange-500" />
        </motion.div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-6">
            <Layers className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-semibold text-gray-900 mb-4">Mission Data Not Found</h1>
          <p className="text-gray-500 mb-8 font-light italic">The coordinates for this trip are no longer available in our satellite network.</p>
          <Link to="/dashboard">
            <Button variant="secondary" className="px-8 font-bold uppercase tracking-widest text-xs">Return to Base</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-40 relative">
      <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-orange-50/20 to-transparent pointer-events-none -z-10" />

      {/* Top Progress / Status Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 z-[100] bg-gray-100 overflow-hidden">
        {isGenerating && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-1/2 h-full bg-gradient-to-r from-transparent via-orange-500 to-transparent shadow-[0_0_8px_rgba(249,115,22,0.6)]"
          />
        )}
      </div>

      <main className="max-w-6xl mx-auto px-6 pt-32 sm:pt-48">
        <div className="flex flex-col lg:flex-row gap-16 items-start">

          {/* Left Column: Trip Info */}
          <div className="flex-1 w-full lg:sticky lg:top-48">
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] hover:text-orange-600 transition-colors mb-12 group">
              <ChevronLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
              Satellite Overview
            </Link>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center gap-6 mb-10">
                <div className="w-20 h-20 rounded-3xl bg-orange-500 shadow-2xl shadow-orange-500/20 flex items-center justify-center text-4xl border-b-2 border-orange-700">
                  {getDestinationIcon(trip.destination)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <div className={cx(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] border",
                      trip.status === 'active' ? "bg-orange-50 text-orange-600 border-orange-100" :
                        trip.status === 'completed' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                          "bg-gray-100 text-gray-500 border-transparent text-gray-400 font-medium"
                    )}>
                      Status: {trip.status}
                    </div>
                    <div className="text-[10px] font-bold text-gray-300 uppercase tracking-widest flex items-center gap-1.5">
                      <Clock className="w-3 h-3" /> Updated {formatRelativeTime(trip.updatedAt)}
                    </div>
                  </div>
                  <h1 className="text-5xl sm:text-7xl font-semibold tracking-tighter text-gray-900 leading-none">
                    {trip.destination}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap gap-8 items-center mb-16">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Duration</div>
                    <div className="text-xl font-semibold text-gray-900 leading-none">{trip.days} Solar Days</div>
                  </div>
                </div>
                {trip.itinerary && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                      <Map className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Type</div>
                      <div className="text-xl font-semibold text-gray-900 leading-none">Full Synthesis</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 pb-12 border-b border-gray-100">
                {!trip.itinerary && (
                  <Button
                    onClick={() => generateMutation.mutate()}
                    disabled={isGenerating || trip.aiGeneratedCount >= 5}
                    className="h-14 rounded-2xl bg-orange-500 text-white font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-xl shadow-orange-500/10 border-b-2 border-orange-700"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Syncing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" /> Start AI Sync
                      </>
                    )}
                  </Button>
                )}
                <Button variant="secondary" className="h-14 rounded-2xl font-bold uppercase tracking-widest text-xs border border-gray-100 px-6 flex items-center justify-center gap-3 transition-colors hover:bg-gray-50">
                  <Share2 className="w-4 h-4" /> Export Mission
                </Button>
                <button
                  onClick={() => { if (window.confirm('Terminate mission data permanently?')) deleteMutation.mutate(); }}
                  disabled={deleteMutation.isPending}
                  className="h-14 flex items-center justify-center gap-2 text-[10px] font-bold text-gray-300 hover:text-red-500 uppercase tracking-widest transition-colors col-span-2 group"
                >
                  <Trash2 className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" /> Permanently Delete
                </button>
              </div>

              <div className="mt-8 flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                <div className="flex items-center gap-3">
                  <Zap className="w-3.5 h-3.5 text-orange-500" />
                  Quotas: {trip.aiGeneratedCount} / 5 Generations
                </div>
                <SolarMark className="w-6 h-6 opacity-20" />
              </div>
            </motion.div>
          </div>

          {/* Right Column: Itinerary Details */}
          <div className="w-full lg:w-[600px] shrink-0">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="generating"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-[40px] p-12 shadow-2xl shadow-black/5 border border-gray-100 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/5 blur-3xl -z-1" />
                  <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mb-10 ring-8 ring-orange-50/50">
                      <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                    </div>
                    <h2 className="text-3xl font-semibold text-gray-900 mb-6 tracking-tight">Crafting Expedition...</h2>
                    <p className="text-gray-500 font-light text-lg mb-10 leading-relaxed italic">
                      Wanderlust AI is analyzing localized topographical data and seasonal patterns in <span className="text-gray-900 font-medium"> {trip.destination}</span> to synthesize your itinerary.
                    </p>

                    <div className="w-full space-y-3">
                      <div className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">Sync Status</div>
                      <div className="px-6 py-3 rounded-2xl bg-gray-50 text-gray-900 font-bold text-sm tracking-widest uppercase border border-gray-100 inline-block">
                        {jobStatus?.state?.toUpperCase() || 'INITIALIZING'}
                      </div>
                    </div>

                    <div className="mt-12 flex items-center gap-1.5 justify-center">
                      {[1, 2, 3].map(i => (
                        <motion.div
                          key={i}
                          animate={{ opacity: [0.2, 1, 0.2] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                          className="w-1.5 h-1.5 rounded-full bg-orange-500"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : trip.itinerary ? (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-[40px] p-10 sm:p-14 shadow-2xl shadow-black/5 border border-gray-100 prose prose-slate prose-lg max-w-none"
                >
                  <div className="mb-14 flex items-center justify-between pb-8 border-b border-gray-50">
                    <div className="text-xs font-bold text-gray-300 uppercase tracking-[0.3em]">Full Mission Itinerary</div>
                    <Layers className="w-5 h-5 text-gray-100" />
                  </div>

                  <div className="itinerary-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {trip.itinerary}
                    </ReactMarkdown>
                  </div>

                  <FeatureDivider className="mt-20 my-10 opacity-30" />
                  <div className="flex flex-col items-center gap-4 text-center">
                    <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">End of Generated Details</p>
                    <SolarMark className="w-8 h-8 opacity-10 grayscale" />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-gray-50/50 rounded-[40px] border-2 border-dashed border-gray-200 p-20 flex flex-col items-center text-center justify-center opacity-80"
                >
                  <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-gray-200 mb-8 border border-gray-100 shadow-sm">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-semibold text-gray-400 mb-3 tracking-tight">Deployment Pending</h3>
                  <p className="text-gray-400 font-light max-w-xs leading-relaxed italic">Itinerary synthesis has not been initiated for this mission yet.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <style>{`
        .itinerary-content h1, .itinerary-content h2 { 
            @apply text-gray-900 font-semibold tracking-tight uppercase text-sm border-l-4 border-orange-500 pl-4 mb-8 mt-12; 
        }
        .itinerary-content h3 {
            @apply text-base font-bold text-gray-900 mt-8 mb-4;
        }
        .itinerary-content p {
            @apply text-gray-600 font-light leading-relaxed mb-6;
        }
        .itinerary-content ul, .itinerary-content ol {
            @apply mb-8 pl-5 space-y-3;
        }
        .itinerary-content li {
            @apply text-gray-600 font-light leading-relaxed;
        }
        .itinerary-content strong {
            @apply font-semibold text-gray-900;
        }
        .itinerary-content hr {
            @apply my-12 border-gray-50;
        }
      `}</style>
    </div>
  );
}
