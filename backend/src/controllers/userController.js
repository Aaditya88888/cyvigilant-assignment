import User from "../models/User.js";
import Conversation from "../models/Conversation.js";

export const createOrGetUser = async (req, res) => {
  try {
    const username = req.username;

    let user = await User.findOne({ username });

    let isNewUser = false;

    if (!user) {
      user = await User.create({
        username,
      });

      isNewUser = true;
    }

    const history = await Conversation.find({
      user: user._id,
    }).sort({
      updatedAt: -1,
    });

    return res.status(200).json({
      success: true,
      isNewUser,
      message: isNewUser ? "Account created successfully." : "Welcome back!",
      user,
      history,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
