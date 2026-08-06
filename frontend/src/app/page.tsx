"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { login, ROLE_DASHBOARD } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      router.push(ROLE_DASHBOARD[user.role] || "/dashboard/worker");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 sm:p-8 font-sans relative overflow-hidden bg-[#FAFAFA] selection:bg-black selection:text-white">
      
      {/* Inline styles for custom fluid and clay animations (Light Monochrome) */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 15s infinite; }
        .animation-delay-2000 { animation-delay: 4s; }
        .animation-delay-4000 { animation-delay: 8s; }
        
        .clay-input-light {
          box-shadow: inset 3px 3px 6px rgba(0,0,0,0.06), inset -3px -3px 6px rgba(255,255,255,1);
        }
        .clay-btn-dark {
          box-shadow: 4px 4px 12px rgba(0,0,0,0.15), -2px -2px 8px rgba(255,255,255,1), inset 0px 2px 4px rgba(255,255,255,0.2);
        }
        .clay-btn-dark:active {
          box-shadow: inset 3px 3px 8px rgba(0,0,0,0.5), inset -3px -3px 8px rgba(255,255,255,0.1);
        }
        .glass-panel-light {
          box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.05);
          backdrop-filter: blur(32px);
          -webkit-backdrop-filter: blur(32px);
        }
      `}} />

      {/* Fluid Liquid Background Blobs (Grayscale Light) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-gray-200 rounded-full blur-[100px] opacity-60 animate-blob" />
        <div className="absolute top-[20%] right-[-10%] w-[45vw] h-[45vw] bg-gray-300 rounded-full blur-[100px] opacity-40 animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-20%] left-[20%] w-[60vw] h-[60vw] bg-gray-100 rounded-full blur-[120px] opacity-80 animate-blob animation-delay-4000" />
      </div>

      <div className="w-full max-w-[1200px] relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        
        {/* Left Intro Card (Light Glassmorphism) */}
        <div className="glass-panel-light bg-white/60 border border-white/80 rounded-[3rem] p-8 lg:p-14 relative overflow-hidden flex flex-col justify-between h-full min-h-[500px]">
          {/* Glass reflection */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/80 to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col h-full">
            {/* Minimalist Logo */}
            <div className="flex items-center gap-4 mb-12">
              <div className="w-12 h-12 rounded-2xl bg-black border border-gray-800 flex items-center justify-center clay-btn-dark">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 16V7a2 2 0 00-2-2H6a2 2 0 00-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 01-.9 1.45H3.62a1 1 0 01-.9-1.45L4 16" />
                </svg>
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-black drop-shadow-sm">
                Cloud CMS
              </span>
            </div>
            
            <div className="mt-auto">
              <h1 className="font-display text-4xl lg:text-5xl font-bold tracking-tight text-black leading-[1.15] mb-6 drop-shadow-sm">
                Complete ISP Management & Billing.
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed font-medium mb-10 max-w-md">
                The all-in-one platform for internet service providers. Manage customer connections, automate monthly billing, and monitor network health from a centralized dashboard.
              </p>
            </div>
          </div>
        </div>

        {/* Right Login Card (Light Glass + Claymorphism) */}
        <div className="w-full max-w-md mx-auto">
          <div className="glass-panel-light bg-white/60 border border-white/80 rounded-[3rem] p-8 lg:p-12 relative overflow-hidden transition-all hover:bg-white/70 duration-500 group">
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/80 to-transparent pointer-events-none rounded-t-[3rem]" />
            
            <div className="relative z-10">
              <div className="mb-10 text-center">
                <h2 className="font-display text-3xl font-bold text-black tracking-tight">Log In</h2>
                <p className="text-sm text-black mt-2 font-medium">Access your portal</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="space-y-2 group/input">
                  <label className="block text-sm font-bold text-gray-600 ml-4 transition-colors group-focus-within/input:text-black">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@isp.com"
                    className="clay-input-light w-full px-6 py-4 rounded-3xl bg-white/50 border border-white/40 text-black text-sm font-semibold placeholder-gray-400 focus:outline-none focus:bg-white/80 focus:border-white transition-all duration-300"
                  />
                </div>

                <div className="space-y-2 group/input">
                  <div className="flex items-center justify-between ml-4 mr-4">
                    <label className="block text-sm font-bold text-gray-600 transition-colors group-focus-within/input:text-black">
                      Password
                    </label>
                    <a href="#" className="text-xs font-bold text-black hover:text-black transition-colors">
                      Forgot?
                    </a>
                  </div>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="clay-input-light w-full px-6 py-4 rounded-3xl bg-white/50 border border-white/40 text-black text-sm font-semibold placeholder-gray-400 focus:outline-none focus:bg-white/80 focus:border-white transition-all duration-300"
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-600 text-sm font-bold bg-red-50 p-4 rounded-2xl border border-red-100 backdrop-blur-md">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {error}
                  </div>
                )}

                <button
                  id="login-btn"
                  type="submit"
                  disabled={loading}
                  className="clay-btn-dark w-full py-4 px-6 bg-black hover:bg-gray-900 text-white text-base font-extrabold rounded-3xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-3 mt-6 active:translate-y-1.5"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-5 h-5 text-white/70" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Authenticating...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>
            </div>
            
            <div className="mt-8 text-center">
              <p className="text-sm text-black font-bold">
                Need access? <a href="#" className="text-black font-extrabold hover:underline">Contact IT Support</a>
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
