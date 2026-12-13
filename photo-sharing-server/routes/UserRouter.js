const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");

const router = express.Router();

/*
 * POST /user
 * Đăng ký tài khoản mới.
 */
router.post("/", async (request, response) => {
  const {
    login_name,
    password,
    first_name,
    last_name,
    location,
    description,
    occupation,
  } = request.body;

  if (
    typeof login_name !== "string" ||
    login_name.trim() === ""
  ) {
    return response.status(400).send("login_name is required");
  }

  if (
    typeof password !== "string" ||
    password.trim() === ""
  ) {
    return response.status(400).send("password is required");
  }

  if (
    typeof first_name !== "string" ||
    first_name.trim() === ""
  ) {
    return response.status(400).send("first_name is required");
  }

  if (
    typeof last_name !== "string" ||
    last_name.trim() === ""
  ) {
    return response.status(400).send("last_name is required");
  }

  try {
    const normalizedLoginName = login_name.trim().toLowerCase();

    const existingUser = await User.findOne({
      login_name: normalizedLoginName,
    });

    if (existingUser) {
      return response.status(400).send("login_name already exists");
    }

    const newUser = await User.create({
      login_name: normalizedLoginName,
      password: password.trim(),
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location:
        typeof location === "string" ? location.trim() : "",
      description:
        typeof description === "string" ? description.trim() : "",
      occupation:
        typeof occupation === "string" ? occupation.trim() : "",
    });

    response.status(200).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      location: newUser.location,
      description: newUser.description,
      occupation: newUser.occupation,
    });
  } catch (error) {
    console.error(error);
    response.status(500).send("Unable to register user");
  }
});

/*
 * GET /user/list
 */
router.get("/list", async (request, response) => {
  try {
    const users = await User.find(
      {},
      {
        _id: 1,
        first_name: 1,
        last_name: 1,
      }
    ).lean();

    response.json(users);
  } catch (error) {
    console.error(error);
    response.status(500).send("Unable to fetch users");
  }
});

/*
 * GET /user/:id
 */
router.get("/:id", async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).send("Invalid user id");
  }

  try {
    const user = await User.findById(
      id,
      {
        _id: 1,
        first_name: 1,
        last_name: 1,
        location: 1,
        description: 1,
        occupation: 1,
      }
    ).lean();

    if (!user) {
      return response.status(400).send("User not found");
    }

    response.json(user);
  } catch (error) {
    console.error(error);
    response.status(500).send("Unable to fetch user");
  }
});

module.exports = router;