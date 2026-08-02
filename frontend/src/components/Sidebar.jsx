import React from "react";
import { Bot, Plus, MessageSquare, ChevronDown, Trash2 } from "lucide-react";

function formatTimestamp(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays > 0 && diffDays <= 7) {
    return `${diffDays} days ago`;
  }

  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function Sidebar({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onCloseMobile,
  currentUser,
}) {
  const displayName = currentUser?.username
    ? currentUser.username.charAt(0).toUpperCase() + currentUser.username.slice(1)
    : "User";

  const initialLetter = currentUser?.username
    ? currentUser.username.charAt(0).toUpperCase()
    : "U";

  return (
    <aside className="w-[300px] max-w-[300px] h-full bg-[#0d121f] flex flex-col justify-between select-none border-r border-[#192238]/40 shrink-0 text-slate-200">
      {/* Top Section */}
      <div className="flex flex-col px-4 pt-5 pb-2 overflow-hidden flex-1">
        {/* Header / Brand */}
        <div className="flex items-center gap-3 px-2 mb-5">
          <div className="w-10 h-10 rounded-xl bg-[#5c4efe] flex items-center justify-center shadow-lg shadow-[#5c4efe]/20 shrink-0">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-[17px] font-bold text-white tracking-wide">
            AI Support Assistant
          </h1>
        </div>

        {/* New Chat Button */}
        <button
          onClick={() => {
            onNewChat();
            if (onCloseMobile) onCloseMobile();
          }}
          className="w-full py-3 px-4 bg-[#5c4efe] hover:bg-[#4f42ea] active:scale-[0.98] transition-all rounded-xl text-white font-medium text-[15px] flex items-center justify-center gap-2 shadow-md shadow-[#5c4efe]/25 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>New Chat</span>
        </button>

        {/* Recent Conversations List Header */}
        <div className="mt-6 mb-2.5 px-2">
          <h2 className="text-[13px] font-medium text-[#718096] tracking-wide">
            Recent Conversations
          </h2>
        </div>

        {/* Scrollable Conversation List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
          {conversations.length === 0 ? (
            <div className="px-3 py-4 text-[#64748b] text-[13px] text-center">
              No conversations yet. Start a new chat!
            </div>
          ) : (
            conversations.map((conv) => {
              const convId = conv._id || conv.id;
              const isActive = convId === activeId;
              const timeDisplay = conv.updatedAt
                ? formatTimestamp(conv.updatedAt)
                : conv.time || "";

              return (
                <div
                  key={convId}
                  onClick={() => {
                    onSelectConversation(convId);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className={`group w-full px-3.5 py-3 rounded-xl flex items-center justify-between text-[14px] cursor-pointer transition-all ${
                    isActive
                      ? "bg-[#5c4efe]/15 border border-[#5c4efe] text-white shadow-sm"
                      : "bg-transparent border border-transparent text-[#94a3b8] hover:bg-[#171e31] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <MessageSquare
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-[#a5b4fc]" : "text-[#64748b]"
                      }`}
                    />
                    <span className="truncate text-[13.5px] font-normal leading-tight">
                      {conv.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[12px] text-[#64748b] font-normal group-hover:hidden md:group-hover:inline">
                      {timeDisplay}
                    </span>

                    {/* Delete Chat Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onDeleteConversation) onDeleteConversation(convId);
                      }}
                      title="Delete conversation"
                      className="p-1 rounded-lg text-[#64748b] hover:text-rose-400 hover:bg-rose-500/10 transition-colors opacity-80 md:opacity-0 group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-[#192238]/60 mt-auto">
        <div className="flex items-center justify-between p-2 rounded-xl hover:bg-[#171e31] cursor-pointer transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#272368] border border-[#3e389e]/50 flex items-center justify-center text-white font-semibold text-sm shadow-inner">
              {initialLetter}
            </div>
            <span className="text-white font-medium text-[14px]">
              {displayName}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-[#64748b]" />
        </div>
      </div>
    </aside>
  );
}
