import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useMutation } from '@tanstack/react-query';
import { Mail, Lock, LogIn, ArrowRight, Loader2, Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/solar/Button';
import { SolarMark } from '@/components/solar/SolarMark';
import { cx } from '@/lib/utils';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login, error, clearError } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: () => login({ email, password }),
    onSuccess: () => navigate('/dashboard'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      clearError();
      loginMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 pt-20 pb-32 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-50/50 via-white to-white overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent shadow-[0_1px_3px_rgba(0,0,0,0.05)]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none -z-10">
        <Compass className="w-[500px] h-[500px] text-gray-900" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-12">
          <Link to="/" className="inline-block mb-8 transform transition-transform hover:scale-110 active:scale-95">
            <div className="w-16 h-16 rounded-2xl bg-orange-500 shadow-xl shadow-orange-500/30 flex items-center justify-center border-b-2 border-orange-700">
              <SolarMark className="w-8 h-8 text-white" />
            </div>
          </Link>
          <h1 className="text-4xl font-semibold tracking-tight text-gray-900 mb-3">Welcome Back</h1>
          <p className="text-gray-500 font-light">Continue planning your next great adventure.</p>
        </div>

        <div className="bg-white rounded-[32px] p-10 shadow-2xl shadow-black/5 border border-gray-100 relative overflow-hidden group">
          {/* Form Detail Decor */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl -z-1" />

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm font-medium"
              >
                {error}
              </motion.div>
            )}

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Satellite Email</label>
                <div className="relative group/field">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none transition-colors group-focus-within/field:text-orange-500">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="email"
                    placeholder="name@nexus.com"
                    className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all text-sm font-medium"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Secure Access Key</label>
                  <a href="#" className="text-[10px] font-bold text-orange-600 hover:text-orange-700 uppercase tracking-widest">Forgot?</a>
                </div>
                <div className="relative group/field">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none transition-colors group-focus-within/field:text-orange-500">
                    <Lock className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all text-sm font-medium"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full h-14 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-semibold flex items-center justify-center gap-3 shadow-lg shadow-orange-500/20 border-b-2 border-orange-700 transition-all text-lg"
            >
              {loginMutation.isPending ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  Connect Sync <LogIn className="w-5 h-5" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-10 pt-8 border-t border-gray-50 text-center">
            <p className="text-sm text-gray-500 font-light">
              No clearance yet?{' '}
              <Link to="/register" className="font-semibold text-orange-600 hover:text-orange-700 transition-colors ml-1 underline decoration-orange-200 underline-offset-4">
                Join our network free
              </Link>
            </p>
          </div>
        </div>
      </motion.div>

      <div className="mt-16 flex items-center gap-8 opacity-30 grayscale hover:grayscale-0 transition-all duration-700 pointer-events-none">
        <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-[0.2em] text-gray-900 border-x border-gray-400 px-6">
          Secured By Nexus
        </div>
      </div>
    </div>
  );
}
