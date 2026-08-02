import React, { useState } from "react";
import { Bot, CheckCheck, Copy, ThumbsUp, ThumbsDown, Check, Loader2 } from "lucide-react";

function formatMessageTime(timeStr) {
  if (!timeStr) return "";
  const date = new Date(timeStr);
  if (isNaN(date.getTime())) return timeStr;
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function ChatArea({ messages, loadingMessages, isAiTyping, onToggleLike }) {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  if (loadingMessages) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#f8fafc] dark:bg-[#070a12]">
        <Loader2 className="w-8 h-8 text-[#5c4efe] animate-spin mb-2" />
        <span className="text-[14px] text-[#64748b] dark:text-slate-400">Loading messages...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6 bg-[#f8fafc] dark:bg-[#070a12] custom-scrollbar">
      {/* Date Separator */}
      <div className="flex justify-center my-2">
        <span className="bg-[#eaedf4] dark:bg-[#161e31] text-[#64748b] dark:text-slate-400 text-[12px] font-medium px-3.5 py-1 rounded-lg shadow-2xs">
          Today
        </span>
      </div>

      {/* Empty Messages State */}
      {(!messages || messages.length === 0) && !isAiTyping && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#5c4efe]/10 flex items-center justify-center mb-3">
            <Bot className="w-6 h-6 text-[#5c4efe]" />
          </div>
          <h3 className="text-base font-semibold text-[#0f172a] dark:text-white">Start a new conversation</h3>
          <p className="text-[13.5px] text-[#64748b] dark:text-slate-400 mt-1 max-w-sm">
            Ask any question to get instant AI support assistance.
          </p>
        </div>
      )}

      {/* Message List */}
      {messages &&
        messages.map((msg, index) => {
          const msgId = msg._id || msg.id || index;
          const isUser = msg.role === "user" || msg.sender === "user";
          const messageText = msg.content || msg.text || "";
          const displayTime = msg.createdAt ? formatMessageTime(msg.createdAt) : msg.time || "";

          if (isUser) {
            return (
              <div key={msgId} className="flex justify-end w-full">
                <div className="max-w-[85%] md:max-w-[70%] bg-[#5c4efe] text-white px-4 py-3 md:px-5 md:py-3.5 rounded-2xl shadow-sm rounded-tr-md">
                  <p className="text-[14.5px] leading-relaxed font-normal whitespace-pre-wrap">
                    {messageText}
                  </p>
                  <div className="flex items-center justify-end gap-1 mt-1 text-[11px] text-[#c7d2fe]">
                    <span>{displayTime}</span>
                    <CheckCheck className="w-4 h-4 text-[#c7d2fe]" />
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={msgId} className="flex items-start gap-3 w-full max-w-[92%] md:max-w-[80%]">
              {/* Bot Avatar */}
              <div className="w-9 h-9 rounded-full bg-[#f0edff] dark:bg-[#1b1744] border border-[#e0daff] dark:border-[#372f7d] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <Bot className="w-5 h-5 text-[#5c4efe] dark:text-[#a5b4fc]" />
              </div>

              {/* Message Card */}
              <div className="flex-1 bg-white dark:bg-[#111726] border border-[#e2e8f0]/90 dark:border-[#192238] rounded-2xl p-4 md:p-5 shadow-2xs">
                <p className="text-[#1e293b] dark:text-slate-100 text-[14.5px] leading-relaxed font-normal whitespace-pre-wrap">
                  {messageText}
                </p>

                {/* Footer Toolbar */}
                <div className="flex items-center justify-between mt-3 pt-1 text-[12px] text-[#94a3b8] dark:text-slate-400">
                  <span>{displayTime}</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleCopy(msgId, messageText)}
                      title="Copy to clipboard"
                      className="p-1 hover:text-[#5c4efe] dark:hover:text-indigo-400 transition-colors cursor-pointer"
                    >
                      {copiedId === msgId ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      onClick={() => onToggleLike && onToggleLike(msgId, "like")}
                      title="Like response"
                      className={`p-1 transition-colors cursor-pointer ${
                        msg.liked === "like"
                          ? "text-[#5c4efe] dark:text-indigo-400"
                          : "hover:text-[#5c4efe] dark:hover:text-indigo-400"
                      }`}
                    >
                      <ThumbsUp
                        className={`w-4 h-4 ${
                          msg.liked === "like" ? "fill-[#5c4efe]/20" : ""
                        }`}
                      />
                    </button>

                    <button
                      onClick={() => onToggleLike && onToggleLike(msgId, "dislike")}
                      title="Dislike response"
                      className={`p-1 transition-colors cursor-pointer ${
                        msg.liked === "dislike"
                          ? "text-rose-500"
                          : "hover:text-rose-500"
                      }`}
                    >
                      <ThumbsDown
                        className={`w-4 h-4 ${
                          msg.liked === "dislike" ? "fill-rose-500/20" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

      {/* AI 3-Dot Typing Indicator Animation */}
      {isAiTyping && (
        <div className="flex items-start gap-3 w-full max-w-[92%] md:max-w-[80%] animate-fade-in">
          <div className="w-9 h-9 rounded-full bg-[#f0edff] dark:bg-[#1b1744] border border-[#e0daff] dark:border-[#372f7d] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
            <Bot className="w-5 h-5 text-[#5c4efe] dark:text-[#a5b4fc]" />
          </div>

          <div className="bg-white dark:bg-[#111726] border border-[#e2e8f0]/90 dark:border-[#192238] rounded-2xl px-5 py-4 shadow-2xs flex items-center gap-1.5 min-w-[75px]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5c4efe] animate-bounce [animation-delay:-0.32s]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#5c4efe] animate-bounce [animation-delay:-0.16s]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#5c4efe] animate-bounce" />
          </div>
        </div>
      )}
    </div>
  );
}
