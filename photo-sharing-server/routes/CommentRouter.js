const express = require("express");
const mongoose = require("mongoose");

const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

router.post("/:photo_id", async (request, response) => {
  const { photo_id } = request.params;
  const { comment } = request.body;

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return response.status(400).send("Invalid photo id");
  }

  if (
    typeof comment !== "string" ||
    comment.trim() === ""
  ) {
    return response.status(400).send("Comment cannot be empty");
  }

  if (!request.session.user_id) {
    return response.status(401).send("User is not logged in");
  }

  try {
    const photo = await Photo.findById(photo_id);

    if (!photo) {
      return response.status(400).send("Photo not found");
    }

    const currentUser = await User.findById(
      request.session.user_id,
      {
        _id: 1,
        first_name: 1,
        last_name: 1,
      }
    ).lean();

    if (!currentUser) {
      return response.status(401).send("Logged-in user not found");
    }

    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: currentUser._id,
    });

    await photo.save();

    const savedComment =
      photo.comments[photo.comments.length - 1];

    response.status(200).json({
      _id: savedComment._id,
      comment: savedComment.comment,
      date_time: savedComment.date_time,
      user: {
        _id: currentUser._id,
        first_name: currentUser.first_name,
        last_name: currentUser.last_name,
      },
    });
  } catch (error) {
    console.error(error);
    response.status(500).send("Unable to add comment");
  }
});

module.exports = router;