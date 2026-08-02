import React, { useState } from "react";
import { Bot, Loader2, ArrowRight } from "lucide-react";

export default function UsernameModal({ onSubmit, loading }) {
  const [username, setUsername] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || loading) return;
    onSubmit(username.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-[420px] bg-white dark:bg-[#111726] border border-[#e2e8f0] dark:border-[#192238] rounded-3xl p-6 md:p-8 shadow-2xl transition-all">
        {/* Header Icon */}
        <div className="flex justify-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-[#5c4efe] flex items-center justify-center shadow-lg shadow-[#5c4efe]/30">
            <Bot className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Modal Headings */}
        <div className="text-center mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0f172a] dark:text-white tracking-tight">
            Welcome 👋
          </h2>
          <p className="text-[14px] md:text-[15px] text-[#64748b] dark:text-slate-400 mt-1.5">
            Enter your username to continue
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoFocus
              disabled={loading}
              className="w-full px-4 py-3.5 rounded-xl bg-[#f8fafc] dark:bg-[#070a12] border border-[#e2e8f0] dark:border-[#192238] text-[#0f172a] dark:text-white placeholder-[#94a3b8] dark:placeholder-slate-500 focus:outline-none focus:border-[#5c4efe] dark:focus:border-[#5c4efe] text-[15px] transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={!username.trim() || loading}
            className="w-full py-3.5 px-4 bg-[#5c4efe] hover:bg-[#4f42ea] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-[15px] rounded-xl flex items-center justify-center gap-2 shadow-md shadow-[#5c4efe]/25 transition-all cursor-pointer active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Validating...</span>
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
