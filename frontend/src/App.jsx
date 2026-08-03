import React, { useState, useEffect, useRef } from "react";
import { Routes, Route, useNavigate, useParams, Navigate } from "react-router-dom";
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

function ChatMain() {
  const { conversationId } = useParams();
  const navigate = useNavigate();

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

  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const activeId = conversationId || null;

  // Ref to track latest active conversation request to avoid race conditions
  const activeFetchIdRef = useRef(null);

  // Load user's conversations list whenever currentUser changes
  useEffect(() => {
    if (currentUser && currentUser._id) {
      fetchConversationsApi(currentUser._id)
        .then((userHistory) => {
          setConversations(userHistory);
        })
        .catch(() => {});
    } else {
      setConversations([]);
    }
  }, [currentUser?._id]);

  // Load messages whenever activeId (from URL) or currentUser changes
  useEffect(() => {
    if (!currentUser || !currentUser._id) return;

    if (!activeId) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    activeFetchIdRef.current = activeId;
    setLoadingMessages(true);

    fetchMessagesApi(activeId)
      .then((msgs) => {
        // Guard against race conditions: only update if still on same conversation
        if (activeFetchIdRef.current === activeId) {
          setMessages(msgs);
        }
      })
      .catch((err) => {
        if (activeFetchIdRef.current === activeId) {
          toast.error(err.message || "Failed to load conversation", {
            toastId: `conv_err_${activeId}`,
          });
          setMessages([]);
          // Navigate gracefully to /chat if conversation ID is invalid/deleted/not found
          navigate("/chat", { replace: true });
        }
      })
      .finally(() => {
        if (activeFetchIdRef.current === activeId) {
          setLoadingMessages(false);
        }
      });
  }, [activeId, currentUser?._id, navigate]);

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

        toast.success(`Welcome back, ${formattedName}! 👋`, {
          toastId: "welcome_success",
        });

        const userHistory = res.history || [];
        setConversations(userHistory);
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
    setMessages([]);
    setConversations([]);
    localStorage.removeItem("chat_user");
    navigate("/chat");
    toast.success("Logged out successfully", {
      toastId: "logout_succ",
    });
  };

  // Switch Active Conversation via React Router
  const handleSelectConversation = (convId) => {
    if (convId === activeId) return;
    navigate(`/chat/${convId}`);
  };

  // Start New Chat via React Router
  const handleNewChat = () => {
    if (!activeId) return;
    navigate("/chat");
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
            navigate(`/chat/${nextId}`);
          } else {
            navigate("/chat");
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
    setIsAiTyping(true);

    try {
      const res = await sendChatMessageApi(currentUser._id, activeId, text);

      if (res.success) {
        const targetConvId = res.conversationId;

        // Fetch fresh conversation list to update sidebar titles & timestamps
        const updatedHistory = await fetchConversationsApi(currentUser._id);
        setConversations(updatedHistory);

        if (activeId !== targetConvId) {
          // Navigating to /chat/:targetConvId triggers message load via useEffect
          navigate(`/chat/${targetConvId}`);
        } else {
          // If already on that conversation, fetch updated message list
          const msgs = await fetchMessagesApi(targetConvId);
          setMessages(msgs);
        }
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

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/chat" replace />} />
      <Route path="/chat" element={<ChatMain />} />
      <Route path="/chat/:conversationId" element={<ChatMain />} />
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
}
