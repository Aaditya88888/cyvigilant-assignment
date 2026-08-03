import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { generateAIResponse } from "../lib/gemini.js";

export const sendMessage = async (req, res) => {
  try {
    const { userId, conversationId, message } = req.chatData;

    // Check if user exists
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    let conversation;

    // Create new conversation if this is the first message
    if (!conversationId) {
      conversation = await Conversation.create({
        user: user._id,
        title: message,
      });
    } else {
      conversation = await Conversation.findById(conversationId);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found.",
        });
      }
    }

    // Save user's message
    await Message.create({
      conversation: conversation._id,
      role: "user",
      content: message,
    });

    // Generate AI response
    const aiReply = await generateAIResponse(message);

    // Save AI response
    await Message.create({
      conversation: conversation._id,
      role: "assistant",
      content: aiReply,
    });

    return res.status(200).json({
      success: true,
      conversationId: conversation._id,
      reply: aiReply,
    });
  } catch (error) {
    console.error("Chat Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const { userId, search } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required.",
      });
    }

    // Build filter object for user's conversations
    const filter = { user: userId };

    // If search term is provided, perform case-insensitive regex search on conversation title
    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: "i" };
    }

    const history = await Conversation.find(filter)
      .select("_id title updatedAt")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Get History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    const messages = await Message.find({
      conversation: conversationId,
    })
      .select("role content createdAt")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Get Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    // Delete all messages associated with this conversation
    await Message.deleteMany({ conversation: conversationId });

    // Delete the conversation document itself
    await Conversation.findByIdAndDelete(conversationId);

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Conversation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
