import mongoose from "mongoose";

const validateConversationId = (req, res, next) => {
  const { conversationId } = req.params;

  //   const conversation = await Conversation.findById(conversationId);

  // Check if conversationId is provided
  if (!conversationId) {
    return res.status(400).json({
      success: false,
      message: "Conversation ID is required.",
    });
  }

  // Check if conversationId is a valid MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(conversationId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid Conversation ID.",
    });
  }

  // Store the validated conversationId
  req.conversationId = conversationId;

  next();
};

export default validateConversationId;
