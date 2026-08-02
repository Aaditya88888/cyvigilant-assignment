import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ChatArea from "./components/ChatArea";
import MessageInput from "./components/MessageInput";
import MobileDrawer from "./components/MobileDrawer";
import UsernameModal from "./components/UsernameModal";

import {
  validateUsernameApi,
  fetchConversationsApi,
  fetchMessagesApi,
  sendChatMessageApi,
} from "./services/api";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [validatingUser, setValidatingUser] = useState(false);

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);

  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Sync dark theme class to root html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Handle Username Submission & Backend Validation
  const handleUsernameSubmit = async (usernameInput) => {
    setValidatingUser(true);
    try {
      const res = await validateUsernameApi(usernameInput);

      if (res.success && res.user) {
        const user = res.user;
        setCurrentUser(user);

        const formattedName =
          user.username.charAt(0).toUpperCase() + user.username.slice(1);

        // Success Toast
        toast.success(res.message || `Login successful for ${formattedName}!`, {
          toastId: "login_success",
        });

        // Welcome Toast
        toast.info(`Welcome ${formattedName} 👋`, {
          toastId: "welcome_toast",
        });

        // Populate history
        const userHistory = res.history || [];
        setConversations(userHistory);

        if (userHistory.length > 0) {
          const firstConvId = userHistory[0]._id || userHistory[0].id;
          setActiveId(firstConvId);
          loadMessagesForConversation(firstConvId);
        } else {
          setActiveId(null);
          setMessages([]);
        }
      } else {
        toast.error(res.message || "Failed to validate username.", {
          toastId: "val_err",
        });
      }
    } catch (err) {
      toast.error(err.message || "Username validation failed.", {
        toastId: "val_err_catch",
      });
    } finally {
      setValidatingUser(false);
    }
  };

  // Helper to load messages for a given conversation ID
  const loadMessagesForConversation = async (convId) => {
    if (!convId) {
      setMessages([]);
      return;
    }
    setLoadingMessages(true);
    try {
      const msgs = await fetchMessagesApi(convId);
      setMessages(msgs);
    } catch (err) {
      toast.error(err.message || "Error loading messages", {
        toastId: "msg_err",
      });
    } finally {
      setLoadingMessages(false);
    }
  };

  // Switch Active Conversation
  const handleSelectConversation = (convId) => {
    if (convId === activeId) return;
    setActiveId(convId);
    loadMessagesForConversation(convId);
  };

  // Start New Chat
  const handleNewChat = () => {
    setActiveId(null);
    setMessages([]);
  };

  // Send Message Handler
  const handleSendMessage = async (text) => {
    if (!currentUser) {
      toast.error("Please enter a username first.");
      return;
    }

    // Optimistically show user message
    const tempUserMsg = {
      id: `temp_${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await sendChatMessageApi(currentUser._id, activeId, text);

      if (res.success) {
        const targetConvId = res.conversationId;
        setActiveId(targetConvId);

        // Fetch fresh conversation list to update sidebar titles & timestamps
        const updatedHistory = await fetchConversationsApi(currentUser._id);
        setConversations(updatedHistory);

        // Fetch complete message stream
        await loadMessagesForConversation(targetConvId);
      } else {
        toast.error(res.message || "Failed to get AI response.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to send message.");
    }
  };

  const handleToggleLike = (msgId, type) => {
    setMessages((prev) =>
      prev.map((msg) => {
        const id = msg._id || msg.id;
        if (id === msgId) {
          return {
            ...msg,
            liked: msg.liked === type ? null : type,
          };
        }
        return msg;
      })
    );
  };

  const activeConv = conversations.find(
    (c) => (c._id || c.id) === activeId
  );
  const activeTitle = activeConv
    ? activeConv.title
    : activeId === null
    ? "New Conversation"
    : "AI Support Assistant";

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f8fafc] dark:bg-[#070a12] text-[#0f172a] dark:text-slate-100 transition-colors">
      {/* Toastify Container */}
      <ToastContainer
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={darkMode ? "dark" : "light"}
      />

      {/* Step 1: Initial Screen Username Modal Popup */}
      {!currentUser && (
        <UsernameModal
          onSubmit={handleUsernameSubmit}
          loading={validatingUser}
        />
      )}

      {/* Mobile Drawer Navigation */}
      <MobileDrawer
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        currentUser={currentUser}
      />

      {/* Desktop Left Sidebar */}
      <div className="hidden md:block h-full shrink-0">
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          currentUser={currentUser}
        />
      </div>

      {/* Main Chat Content Area */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Top Header */}
        <Header
          activeTitle={activeTitle}
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((prev) => !prev)}
        />

        {/* Scrollable Chat Area */}
        <ChatArea
          messages={messages}
          loadingMessages={loadingMessages}
          onToggleLike={handleToggleLike}
        />

        {/* Fixed Message Input Bar */}
        <MessageInput onSendMessage={handleSendMessage} />
      </main>
    </div>
  );
}
