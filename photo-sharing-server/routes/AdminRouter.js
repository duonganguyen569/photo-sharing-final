const express = require("express");
const User = require("../db/userModel");

const router = express.Router();

router.post("/login", async (request, response) => {
  const { login_name, password } = request.body;

  if (
    typeof login_name !== "string" ||
    login_name.trim() === ""
  ) {
    return response.status(400).send("login_name is required");
  }

  if (
    typeof password !== "string" ||
    password.length === 0
  ) {
    return response.status(400).send("password is required");
  }

  try {
    const user = await User.findOne({
      login_name: login_name.trim(),
      password,
    }).lean();

    if (!user) {
      return response
        .status(400)
        .send("Invalid login name or password");
    }

    request.session.user_id = user._id.toString();

    response.json({
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    });
  } catch (error) {
    console.error(error);
    response.status(500).send("Unable to login");
  }
});

router.post("/logout", (request, response) => {
  if (!request.session.user_id) {
    return response.status(400).send("User is not logged in");
  }

  request.session.destroy((error) => {
    if (error) {
      console.error(error);
      response.status(500).send("Unable to logout");
      return;
    }

    response.json({
      message: "Logout successful",
    });
  });
});

module.exports = router;