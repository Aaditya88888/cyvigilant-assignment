import express from "express";
import validateChat from "../middleware/validateChat.js";
import validateConversationId from "../middleware/validateConversationId.js";

import {
  sendMessage,
  getChatHistory,
  getConversationMessages,
  deleteConversation,
} from "../controllers/chatController.js";

const router = express.Router();

// Send message to AI
router.post("/", validateChat, sendMessage);

// Get all conversations for a user (Sidebar)
router.get("/history", getChatHistory);

// Get all messages of a specific conversation
router.get(
  "/history/:conversationId",
  validateConversationId,
  getConversationMessages,
);

// Delete a specific conversation permanently
router.delete(
  "/:conversationId",
  validateConversationId,
  deleteConversation,
);

export default router;
