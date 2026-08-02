import React from "react";
import Sidebar from "./Sidebar";
import { X } from "lucide-react";

export default function MobileDrawer({
  isOpen,
  onClose,
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  currentUser,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer content sliding from left */}
      <div className="relative z-10 w-[300px] max-w-[85vw] h-full bg-[#0d121f] animate-slide-right shadow-2xl flex flex-col">
        {/* Close Button at top right of drawer */}
        <button
          onClick={onClose}
          className="absolute top-4 right-3 z-20 p-2 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelectConversation={onSelectConversation}
          onNewChat={onNewChat}
          onDeleteConversation={onDeleteConversation}
          onCloseMobile={onClose}
          currentUser={currentUser}
        />
      </div>
    </div>
  );
}
