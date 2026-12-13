const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

router.get("/:id", async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).send("Invalid user id");
  }

  try {
    const user = await User.findById(id).lean();

    if (!user) {
      return response.status(400).send("User not found");
    }

    const photos = await Photo.find({
      user_id: id,
    }).lean();

    const result = await Promise.all(
      photos.map(async (photo) => {
        const comments = await Promise.all(
          (photo.comments || []).map(async (comment) => {
            const commentUser = await User.findById(
              comment.user_id,
              {
                _id: 1,
                first_name: 1,
                last_name: 1,
              }
            ).lean();

            return {
              _id: comment._id,
              comment: comment.comment,
              date_time: comment.date_time,
              user: commentUser,
            };
          })
        );

        return {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments,
        };
      })
    );

    response.json(result);
  } catch (error) {
    console.error(error);
    response.status(500).send("Unable to fetch photos");
  }
});

module.exports = router;