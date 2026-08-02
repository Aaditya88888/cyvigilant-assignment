import mongoose from "mongoose";

const validateChat = (req, res, next) => {
  let { userId, conversationId, message } = req.body;

  // Validate userId
  if (!userId) {
    return res.status(400).json({
      success: false,
      message: "User ID is required.",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid User ID.",
    });
  }

  // Validate conversationId (optional)
  if (conversationId && !mongoose.Types.ObjectId.isValid(conversationId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid Conversation ID.",
    });
  }

  // Validate message
  if (message === undefined || message === null) {
    return res.status(400).json({
      success: false,
      message: "Message is required.",
    });
  }

  if (typeof message !== "string") {
    return res.status(400).json({
      success: false,
      message: "Message must be a string.",
    });
  }

  message = message.trim();

  if (message.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Message cannot be empty.",
    });
  }

  if (message.length > 2000) {
    return res.status(400).json({
      success: false,
      message: "Message cannot exceed 2000 characters.",
    });
  }

  req.chatData = {
    userId,
    conversationId: conversationId || null,
    message,
  };

  next();
};

export default validateChat;
