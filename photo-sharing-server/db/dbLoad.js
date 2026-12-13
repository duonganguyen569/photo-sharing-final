const mongoose = require("mongoose");
require("dotenv").config();

const models = require("../modelData/models.js");
const User = require("./userModel.js");
const Photo = require("./photoModel.js");
const SchemaInfo = require("./schemaInfo.js");

const versionString = "1.0";
const defaultPassword = "123456";

async function dbLoad() {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Successfully connected to MongoDB Atlas!");

    
    await User.deleteMany({});
    await Photo.deleteMany({});
    await SchemaInfo.deleteMany({});

    const userModels = models.userListModel();

    
    const fakeIdToRealId = {};

    
    const fakeUserById = {};

    
    for (const user of userModels) {
      const loginName = user.first_name.toLowerCase();

      const userObject = new User({
        login_name: loginName,
        password: defaultPassword,
        first_name: user.first_name,
        last_name: user.last_name,
        location: user.location || "",
        description: user.description || "",
        occupation: user.occupation || "",
      });

      const savedUser = await userObject.save();

      fakeIdToRealId[user._id] = savedUser._id;
      fakeUserById[user._id] = user;

      console.log(
        `Adding user: ${user.first_name} ${user.last_name} ` +
        `with login name "${loginName}" and ID ${savedUser._id}`
      );
    }

    
    const photoModels = [];

    for (const user of userModels) {
      const userPhotos = models.photoOfUserModel(user._id);
      photoModels.push(...userPhotos);
    }

    
    for (const photo of photoModels) {
      const realPhotoOwnerId = fakeIdToRealId[photo.user_id];

      if (!realPhotoOwnerId) {
        console.warn(
          `Cannot find database user for photo ${photo.file_name}`
        );
        continue;
      }

      const photoObject = new Photo({
        file_name: photo.file_name,
        date_time: photo.date_time,
        user_id: realPhotoOwnerId,
        comments: [],
      });

      for (const comment of photo.comments || []) {
        const fakeCommentUserId = comment.user && comment.user._id;
        const realCommentUserId = fakeIdToRealId[fakeCommentUserId];

        if (!realCommentUserId) {
          console.warn(
            `Cannot find comment user for photo ${photo.file_name}`
          );
          continue;
        }

        photoObject.comments.push({
          comment: comment.comment,
          date_time: comment.date_time,
          user_id: realCommentUserId,
        });

        console.log(
          `Adding comment by ${comment.user.first_name} ` +
          `to photo ${photo.file_name}`
        );
      }

      const savedPhoto = await photoObject.save();

      console.log(
        `Adding photo: ${savedPhoto.file_name} ` +
        `of user ID ${savedPhoto.user_id}`
      );
    }

    const savedSchemaInfo = await SchemaInfo.create({
      version: versionString,
    });

    console.log(
      `SchemaInfo object created with version ${savedSchemaInfo.version}`
    );

    console.log("");
    console.log("Database loading completed successfully.");
    console.log("");
    console.log("Demo login accounts:");
    console.log("  ian      / 123456");
    console.log("  ellen    / 123456");
    console.log("  peregrin / 123456");
    console.log("  rey      / 123456");
    console.log("  april    / 123456");
    console.log("  john     / 123456");
  } catch (error) {
    console.error("Database loading failed:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
}

dbLoad();