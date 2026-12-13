const express = require("express");
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const Photo = require("../db/photoModel");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (request, file, callback) => {
    callback(null, path.join(__dirname, "..", "images"));
  },

  filename: (request, file, callback) => {
    const extension = path.extname(file.originalname);
    const uniqueName =
      `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${extension}`;

    callback(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

router.post("/", upload.single("photo"), async (request, response) => {
  if (!request.file) {
    return response.status(400).send("No photo file was uploaded");
  }

  if (!request.session.user_id) {
    return response.status(401).send("User is not logged in");
  }

  try {
    const newPhoto = await Photo.create({
      file_name: request.file.filename,
      date_time: new Date(),
      user_id: request.session.user_id,
      comments: [],
    });

    response.status(200).json({
      _id: newPhoto._id,
      file_name: newPhoto.file_name,
      date_time: newPhoto.date_time,
      user_id: newPhoto.user_id,
      comments: [],
    });
  } catch (error) {
    console.error(error);
    response.status(500).send("Unable to upload photo");
  }
});

module.exports = router;