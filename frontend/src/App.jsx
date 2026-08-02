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
  deleteConversationApi,
} from "./services/api";

export default function App() {
  // Saved user session
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("chat_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [validatingUser, setValidatingUser] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);

  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Load user data on startup if already authenticated
  useEffect(() => {
    if (currentUser && currentUser._id) {
      fetchConversationsApi(currentUser._id)
        .then((userHistory) => {
          setConversations(userHistory);
          if (userHistory.length > 0) {
            const firstId = userHistory[0]._id || userHistory[0].id;
            setActiveId(firstId);
            loadMessagesForConversation(firstId);
          }
        })
        .catch(() => {});
    }
  }, [currentUser?._id]);

  // Handle Username Modal Submission
  const handleUsernameSubmit = async (usernameInput) => {
    setValidatingUser(true);
    try {
      const res = await validateUsernameApi(usernameInput);

      if (res.success && res.user) {
        const user = res.user;
        setCurrentUser(user);
        localStorage.setItem("chat_user", JSON.stringify(user));

        const formattedName =
          user.username.charAt(0).toUpperCase() + user.username.slice(1);

        // Success & Welcome toasts
        toast.success(res.message || `Login successful for ${formattedName}!`, {
          toastId: "login_success",
        });
        toast.info(`Welcome ${formattedName} 👋`, {
          toastId: "welcome_toast",
        });

        // Load conversations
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

  // Logout flow
  const handleLogout = () => {
    setCurrentUser(null);
    setActiveId(null);
    setMessages([]);
    setConversations([]);
    localStorage.removeItem("chat_user");
    toast.success("Logged out successfully", {
      toastId: "logout_succ",
    });
  };

  // Helper to load messages for a conversation ID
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

  // Delete Conversation permanently via Backend API
  const handleDeleteConversation = async (convId) => {
    try {
      const res = await deleteConversationApi(convId);

      if (res.success) {
        const updatedConvs = conversations.filter(
          (c) => (c._id || c.id) !== convId
        );
        setConversations(updatedConvs);

        if (activeId === convId) {
          if (updatedConvs.length > 0) {
            const nextId = updatedConvs[0]._id || updatedConvs[0].id;
            setActiveId(nextId);
            loadMessagesForConversation(nextId);
          } else {
            setActiveId(null);
            setMessages([]);
          }
        }

        toast.success("Chat deleted successfully", {
          toastId: "del_chat_success",
        });
      } else {
        toast.error(res.message || "Failed to delete chat.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete chat.");
    }
  };

  // Start New Chat
  const handleNewChat = () => {
    setActiveId(null);
    setMessages([]);
  };

  // Send Message & Trigger AI Response Animation
  const handleSendMessage = async (text) => {
    if (!currentUser) {
      toast.error("Please enter a username first.");
      return;
    }

    // Optimistically render user message
    const tempUserMsg = {
      id: `temp_${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    // Show 3-dot AI typing animation
    setIsAiTyping(true);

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
    } finally {
      setIsAiTyping(false);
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
    <div className="flex h-screen h-[100dvh] w-screen overflow-hidden bg-[#f8fafc] dark:bg-[#070a12] text-[#0f172a] dark:text-slate-100 transition-colors">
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
        onDeleteConversation={handleDeleteConversation}
        currentUser={currentUser}
      />

      {/* Desktop Left Sidebar */}
      <div className="hidden md:block h-full shrink-0">
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          currentUser={currentUser}
        />
      </div>

      {/* Main Chat Content Area */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Top Header */}
        <Header
          activeTitle={activeTitle}
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          onLogout={handleLogout}
        />

        {/* Scrollable Chat Area */}
        <ChatArea
          messages={messages}
          loadingMessages={loadingMessages}
          isAiTyping={isAiTyping}
          onToggleLike={handleToggleLike}
        />

        {/* Fixed Message Input Bar */}
        <MessageInput onSendMessage={handleSendMessage} />
      </main>
    </div>
  );
}
