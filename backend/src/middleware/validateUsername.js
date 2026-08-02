const validateUsername = (req, res, next) => {
  let { username } = req.body;

  if (!username) {
    return res.status(400).json({
      success: false,
      message: "Username is required.",
    });
  }

  username = username.trim().toLowerCase();

  if (username.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Username cannot be empty.",
    });
  }

  if (username.length < 3 || username.length > 20) {
    return res.status(400).json({
      success: false,
      message: "Username must be between 3 and 20 characters.",
    });
  }

  const usernameRegex = /^[a-zA-Z0-9_]+$/;

  if (!usernameRegex.test(username)) {
    return res.status(400).json({
      success: false,
      message: "Username can only contain letters, numbers, and underscores.",
    });
  }

  req.username = username;

  next();
};

export default validateUsername;
