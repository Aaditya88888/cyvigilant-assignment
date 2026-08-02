import React, { useState } from "react";
import { Smile, Paperclip, Send } from "lucide-react";

export default function MessageInput({ onSendMessage }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text);
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-[#f8fafc] dark:bg-[#070a12] px-4 md:px-8 pb-4 pt-2 shrink-0">
      <form
        onSubmit={handleSubmit}
        className="w-full bg-white dark:bg-[#111726] border border-[#e2e8f0] dark:border-[#192238] rounded-2xl p-3 md:p-4 flex flex-col justify-between min-h-[90px] md:min-h-[100px] shadow-xs focus-within:border-[#5c4efe] dark:focus-within:border-[#5c4efe] transition-all"
      >
        {/* Text Input Area */}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          rows={2}
          className="w-full bg-transparent resize-none border-none outline-none text-[15px] text-[#1e293b] dark:text-slate-100 placeholder-[#94a3b8] dark:placeholder-slate-500 font-normal leading-relaxed custom-scrollbar"
        />

        {/* Bottom Actions Row inside Card */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-3 text-[#64748b] dark:text-slate-400">
            <button
              type="button"
              title="Add emoji"
              className="p-1 hover:text-[#5c4efe] dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              <Smile className="w-5 h-5" />
            </button>
            <button
              type="button"
              title="Attach file"
              className="p-1 hover:text-[#5c4efe] dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              <Paperclip className="w-5 h-5" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!text.trim()}
            title="Send message"
            className="w-9 h-9 md:w-10 md:h-10 bg-[#5c4efe] hover:bg-[#4f42ea] disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 text-white rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-md shadow-[#5c4efe]/20 shrink-0"
          >
            <Send className="w-4 h-4 md:w-5 md:h-5 -translate-x-0.5 translate-y-0.5" />
          </button>
        </div>
      </form>

      {/* Footer Subtext Disclaimer */}
      <p className="text-center text-[12px] text-[#94a3b8] dark:text-slate-500 mt-2.5 font-normal tracking-tight">
        AI responses may be inaccurate. Please verify important information.
      </p>
    </div>
  );
}
