import React from "react";
import { Menu, Moon, Sun, LogOut } from "lucide-react";

export default function Header({
  activeTitle,
  onToggleMobileSidebar,
  darkMode,
  onToggleTheme,
}) {
  return (
    <header className="h-16 bg-white dark:bg-[#0d121f] border-b border-[#e5e7eb] dark:border-[#192238] px-4 md:px-6 flex items-center justify-between shrink-0 transition-colors">
      {/* Left side: Hamburger button + Conversation Title */}
      <div className="flex items-center gap-3 min-w-0 pr-4">
        <button
          onClick={onToggleMobileSidebar}
          aria-label="Toggle navigation menu"
          className="p-2 -ml-2 rounded-lg text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#181e30] transition-colors md:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-[17px] md:text-[19px] font-bold text-[#0f172a] dark:text-white truncate">
          {activeTitle || "AI Support Assistant"}
        </h2>
      </div>

      {/* Right side: Theme toggle + Logout button */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onToggleTheme}
          aria-label="Toggle dark/light mode"
          className="p-2 rounded-lg text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#171e31] transition-colors cursor-pointer"
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-[#475569]" />
          )}
        </button>

        <button className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[#fee2e2] dark:border-[#421d24] text-[#ef4444] hover:bg-[#fef2f2] dark:hover:bg-[#2c1319] transition-all text-[14px] font-medium cursor-pointer shadow-xs">
          <LogOut className="w-4 h-4 text-[#ef4444]" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
