const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Photo = require("../db/photoModel");

const router = express.Router();

// Xóa đúng một ảnh được chọn và toàn bộ comment nằm trong ảnh đó.
router.delete("/:photo_id", async (request, response) => {
  const { photo_id } = request.params;
  const loggedInUserId = request.session.user_id;

  if (!loggedInUserId) {
    return response.status(401).send("User is not logged in");
  }

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return response.status(400).send("Invalid photo id");
  }

  try {
    const photo = await Photo.findById(photo_id);

    if (!photo) {
      return response.status(404).send("Photo not found");
    }

    // Chỉ chủ sở hữu ảnh mới được xóa ảnh đó.
    if (
      String(photo.user_id) !==
      String(loggedInUserId)
    ) {
      return response
        .status(403)
        .send("You can only delete your own photos");
    }

    // Lưu đường dẫn file trước khi xóa document MongoDB.
    const imagePath = path.join(
      __dirname,
      "..",
      "images",
      photo.file_name
    );

    /*
     * Xóa đúng một Photo document.
     * Các comment nằm trong photo.comments sẽ bị xóa cùng document này.
     * Các ảnh khác và comment của chúng không bị ảnh hưởng.
     */
    await Photo.deleteOne({
      _id: photo_id,
    });

    // Xóa file ảnh vật lý trong thư mục images.
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    return response.status(200).json({
      message: "Selected photo and its comments were deleted",
      photo_id,
    });
  } catch (error) {
    console.error(error);
    return response
      .status(500)
      .send("Unable to delete selected photo");
  }
});

module.exports = router;