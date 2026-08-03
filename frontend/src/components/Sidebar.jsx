import React, { useState, useEffect, useRef } from "react";
import { Bot, Plus, MessageSquare, ChevronDown, Trash2, Search, X, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import useDebounce from "../hooks/useDebounce";
import { fetchConversationsApi } from "../services/api";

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
  // ---------------------------------------------------------------------------
  // OPTIMIZED CHAT SEARCH WITH DEBOUNCING & REQUEST CANCELLATION
  // ---------------------------------------------------------------------------
  // 1. Raw search input state: updates instantly on every keystroke to keep input super responsive.
  const [searchQuery, setSearchQuery] = useState("");

  // 2. Debounced search query: updates only after user stops typing for 400ms.
  //    Interview Explanation: This prevents firing API requests on every single keystroke.
  const debouncedSearchQuery = useDebounce(searchQuery, 400);

  // 3. Filtered search results returned from backend API search endpoint.
  const [searchResults, setSearchResults] = useState(null);

  // 4. Loading state for active in-flight search API request.
  const [isSearching, setIsSearching] = useState(false);

  // Ref to hold the current AbortController instance for cancelling stale HTTP requests.
  const abortControllerRef = useRef(null);

  /**
   * DEBOUNCED SEARCH & REQUEST CANCELLATION EFFECT
   *
   * Technical Breakdown for Technical Interviews:
   * - Trigger: Runs whenever `debouncedSearchQuery` or `currentUser._id` changes.
   * - Cancellation (AbortController): If a previous search HTTP request is still pending
   *   when a new search starts, `abortControllerRef.current.abort()` cancels the previous request.
   * - Performance Optimization: Reduces server load and network bandwidth by eliminating
   *   unnecessary keystroke request spam and avoiding race conditions where earlier slow responses
   *   might overwrite newer search results.
   */
  useEffect(() => {
    // If search box is empty or whitespace-only, reset search state to display all conversations
    if (!debouncedSearchQuery.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      return;
    }

    if (!currentUser?._id) return;

    // Cancel any previous in-flight search request to prevent race conditions
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create a fresh AbortController for the upcoming search request
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSearching(true);

    // Call backend API with search parameter and abort signal
    fetchConversationsApi(currentUser._id, debouncedSearchQuery, {
      signal: controller.signal,
    })
      .then((results) => {
        setSearchResults(results);
        setIsSearching(false);
      })
      .catch((err) => {
        // Silently ignore intentional request cancellations
        if (err.name === "AbortError") {
          return;
        }
        setIsSearching(false);
        // Use React Toastify for unexpected search errors
        toast.error(err.message || "Failed to search conversations.", {
          toastId: "search_error",
        });
      });

    // Cleanup function executed when component unmounts or debounced query changes
    return () => {
      controller.abort();
    };
  }, [debouncedSearchQuery, currentUser?._id]);

  // Handle clearing the search input (via X button or manual reset)
  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults(null);
    setIsSearching(false);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  // Determine list of conversations to display:
  // Use `searchResults` when a search is active, otherwise fallback to `conversations` prop.
  const displayedConversations = searchQuery.trim()
    ? searchResults !== null
      ? searchResults
      : []
    : conversations;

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

        {/* Search Box Component */}
        <div className="mt-3.5 relative">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-[#171e31] text-slate-200 placeholder-[#64748b] border border-[#192238] rounded-xl pl-9 pr-9 py-2 text-[13.5px] focus:outline-none focus:border-[#5c4efe]/60 focus:ring-1 focus:ring-[#5c4efe]/60 transition-all"
            />
            {/* Show Loading Indicator while searching or while user is actively typing */}
            {isSearching || (searchQuery.trim() !== "" && searchQuery !== debouncedSearchQuery) ? (
              <Loader2 className="w-4 h-4 text-[#5c4efe] animate-spin absolute right-3 pointer-events-none" />
            ) : searchQuery ? (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 p-0.5 text-[#64748b] hover:text-white rounded-full transition-colors cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Recent Conversations List Header */}
        <div className="mt-5 mb-2.5 px-2 flex items-center justify-between">
          <h2 className="text-[13px] font-medium text-[#718096] tracking-wide">
            {searchQuery.trim() ? "Search Results" : "Recent Conversations"}
          </h2>
        </div>

        {/* Scrollable Conversation List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
          {displayedConversations.length === 0 ? (
            <div className="px-3 py-6 text-[#64748b] text-[13.5px] text-center flex flex-col items-center justify-center gap-1">
              {searchQuery.trim() ? (
                <>
                  <p className="font-medium text-[#94a3b8]">No conversations found.</p>
                  <p className="text-[12px] text-[#64748b]">Try searching with a different keyword.</p>
                </>
              ) : (
                <p>No conversations yet. Start a new chat!</p>
              )}
            </div>
          ) : (
            displayedConversations.map((conv) => {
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
