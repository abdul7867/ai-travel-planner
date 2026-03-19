import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, Calendar, Plane, Sparkles, Loader2, ArrowLeft, Info, Compass } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { tripsApi } from '@/api/trips';
import { Button } from '@/components/solar/Button';
import { SolarMark } from '@/components/solar/SolarMark';
import FeatureDivider from '@/components/solar/ui/FeatureDivider';
import { cx } from '@/lib/utils';

export default function CreateTrip() {
  const [destination, setDestination] = useState('');
  const [days, setDays] = useState<number | ''>('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async () => {
      const trip = await tripsApi.create({ destination, days: Number(days) });
      const job = await tripsApi.generateItinerary(trip._id);
      return { trip, jobId: job.jobId };
    },
    onSuccess: ({ trip, jobId }) => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      navigate(`/trips/${trip._id}`, { state: { initialJobId: jobId } });
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Satellite communication failure. Please retry.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      setError('Target destination required for navigation.');
      return;
    }
    if (!days || Number(days) < 1 || Number(days) > 30) {
      setError('Mission duration must be between 1 and 30 solar days.');
      return;
    }
    setError(null);
    createMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-32 overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-orange-50/30 to-transparent pointer-events-none -z-10" />
      <div className="absolute top-1/2 left-0 opacity-[0.02] pointer-events-none -z-10">
        <Compass className="w-[800px] h-[800px] text-black -translate-x-1/2" />
      </div>

      <main className="max-w-6xl mx-auto px-6 pt-32 sm:pt-40">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-orange-600 transition-colors mb-12 group">
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          Abort Selection
        </Link>

        <div className="flex flex-col lg:flex-row gap-20 items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1"
          >
            <div className="w-16 h-16 rounded-2xl bg-orange-500 shadow-xl shadow-orange-500/20 flex items-center justify-center border-b-2 border-orange-700 mb-8">
              <Plane className="w-8 h-8 text-white rotate-45" />
            </div>
            <h1 className="text-4xl sm:text-7xl font-semibold tracking-tighter text-gray-900 leading-[1.1] mb-8">
              Initiate your <br />
              <span className="text-orange-600">Next Expedition</span>
            </h1>
            <p className="text-xl text-gray-500 font-light leading-relaxed max-w-xl mb-12">
              Define your coordinates and mission duration. Our AI-powered satellite network will orchestrate a high-resolution itinerary tailored to your parameters.
            </p>

            <div className="space-y-6">
              {[
                { title: "Global Intelligence", desc: "Access real-time data from 200+ countries." },
                { title: "Seamless Sync", desc: "Instantly synchronized across all your devices." },
                { title: "Precision Crafting", desc: "Proprietary LLM logic optimized for travel logistics." }
              ].map((feature, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="mt-1 w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">{feature.title}</h4>
                    <p className="text-sm text-gray-500 font-light mt-0.5">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="w-full lg:w-[480px] shrink-0"
          >
            <div
              className={cx(
                "relative z-10 mt-0 block h-full w-full overflow-hidden",
                "rounded-lg rounded-tr-[26px] bg-white p-8 sm:p-12 shadow-2xl shadow-black/5 shadow-orange-500/5 border border-gray-100"
              )}
            >
              <div className="mb-10 pb-6 border-b border-gray-100 flex items-center justify-between">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Mission Parameters</div>
                <SolarMark className="w-6 h-6 text-gray-200" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-10">
                {error && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm font-medium animate-pulse">
                    {error}
                  </div>
                )}

                <div className="space-y-8">
                  <div className="relative group/field">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1 transition-colors group-focus-within/field:text-orange-500">Destination Coordinates</label>
                    <div className="relative">
                      <MapPin className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within/field:text-orange-500 transition-colors" />
                      <input
                        type="text"
                        placeholder="e.g. Kyoto, Japan"
                        className="w-full pl-8 pr-0 py-3 bg-transparent border-b border-gray-100 focus:border-orange-500 focus:outline-none transition-all text-xl font-medium placeholder:text-gray-200"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="relative group/field">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1 transition-colors group-focus-within/field:text-orange-500">Mission Duration (Solar Days)</label>
                    <div className="relative">
                      <Calendar className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within/field:text-orange-500 transition-colors" />
                      <input
                        type="number"
                        min="1"
                        max="30"
                        placeholder="7"
                        className="w-full pl-8 pr-0 py-3 bg-transparent border-b border-gray-100 focus:border-orange-500 focus:outline-none transition-all text-xl font-medium placeholder:text-gray-200"
                        value={days}
                        onChange={(e) => setDays(Number(e.target.value) || '')}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="w-full h-16 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-bold text-lg flex items-center justify-center gap-4 shadow-xl shadow-orange-500/20 border-b-4 border-orange-700 transition-all uppercase tracking-widest"
                  >
                    {createMutation.isPending ? (
                      <>
                        <Loader2 className="w-7 h-7 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Launch AI Synthesis <Sparkles className="w-5 h-5" />
                      </>
                    )}
                  </Button>

                  <div className="mt-8 flex items-center gap-3 p-4 rounded-xl bg-gray-50/50 border border-gray-100 text-[11px] text-gray-500 leading-relaxed italic">
                    <Info className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    Estimated processing time: 4-6 seconds via Nexus-Core. Generation results are cached for 24 hours.
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
