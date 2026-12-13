import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

import kenobi1 from "../../images/kenobi1.jpg";
import kenobi2 from "../../images/kenobi2.jpg";
import kenobi3 from "../../images/kenobi3.jpg";
import kenobi4 from "../../images/kenobi4.jpg";
import ludgate1 from "../../images/ludgate1.jpg";
import malcolm1 from "../../images/malcolm1.jpg";
import malcolm2 from "../../images/malcolm2.jpg";
import ouster from "../../images/ouster.jpg";
import ripley1 from "../../images/ripley1.jpg";
import ripley2 from "../../images/ripley2.jpg";
import took1 from "../../images/took1.jpg";
import took2 from "../../images/took2.jpg";

const imageMap = {
  "kenobi1.jpg": kenobi1,
  "kenobi2.jpg": kenobi2,
  "kenobi3.jpg": kenobi3,
  "kenobi4.jpg": kenobi4,
  "ludgate1.jpg": ludgate1,
  "malcolm1.jpg": malcolm1,
  "malcolm2.jpg": malcolm2,
  "ouster.jpg": ouster,
  "ripley1.jpg": ripley1,
  "ripley2.jpg": ripley2,
  "took1.jpg": took1,
  "took2.jpg": took2,
};

function formatDate(value) {
  if (!value) {
    return "Unknown date";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function UserPhotos() {
  const { userId } = useParams();

  const [photos, setPhotos] = useState(null);
  const [loadError, setLoadError] = useState("");

  const [commentInputs, setCommentInputs] = useState({});
  const [commentError, setCommentError] = useState("");
  const [commentLoading, setCommentLoading] = useState("");

  const [deleteError, setDeleteError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState("");

  // Lấy danh sách ảnh từ backend.
  useEffect(() => {
    setPhotos(null);
    setLoadError("");

    fetchModel(`/photosOfUser/${userId}`)
      .then((data) => {
        setPhotos(data);
      })
      .catch((error) => {
        setLoadError(error.message);
      });
  }, [userId]);

  // Nhận ảnh mới được upload từ TopBar.
  useEffect(() => {
    const handlePhotoUploaded = (event) => {
      const uploadedPhoto = event.detail;

      if (!uploadedPhoto) {
        return;
      }

      // Chỉ thêm ảnh nếu ảnh thuộc user đang được xem.
      if (
        uploadedPhoto.user_id &&
        String(uploadedPhoto.user_id) !== String(userId)
      ) {
        return;
      }

      setPhotos((previousPhotos) => {
        if (!previousPhotos) {
          return previousPhotos;
        }

        const alreadyExists = previousPhotos.some(
          (photo) => photo._id === uploadedPhoto._id
        );

        if (alreadyExists) {
          return previousPhotos;
        }

        return [uploadedPhoto, ...previousPhotos];
      });
    };

    window.addEventListener(
      "photoUploaded",
      handlePhotoUploaded
    );

    return () => {
      window.removeEventListener(
        "photoUploaded",
        handlePhotoUploaded
      );
    };
  }, [userId]);

  const handleCommentChange = (photoId, value) => {
    setCommentInputs((previousInputs) => ({
      ...previousInputs,
      [photoId]: value,
    }));

    setCommentError("");
  };

  const handleAddComment = async (photoId) => {
    const commentText = (
      commentInputs[photoId] || ""
    ).trim();

    setCommentError("");

    if (!commentText) {
      setCommentError("Comment cannot be empty.");
      return;
    }

    setCommentLoading(photoId);

    try {
      const response = await fetch(
        `/commentsOfPhoto/${photoId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            comment: commentText,
          }),
        }
      );

      if (!response.ok) {
        const message = await response.text();

        throw new Error(
          message || "Unable to add comment"
        );
      }

      const newComment = await response.json();

      setPhotos((previousPhotos) =>
        previousPhotos.map((photo) => {
          if (photo._id !== photoId) {
            return photo;
          }

          return {
            ...photo,
            comments: [
              ...(photo.comments || []),
              newComment,
            ],
          };
        })
      );

      setCommentInputs((previousInputs) => ({
        ...previousInputs,
        [photoId]: "",
      }));
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setCommentLoading("");
    }
  };

  const handleDeletePhoto = async (photoId) => {
    const confirmed = window.confirm(
      "Delete this photo and all of its comments?"
    );

    if (!confirmed) {
      return;
    }

    setDeleteLoading(photoId);
    setDeleteError("");

    try {
      const response = await fetch(
        `/photos/${photoId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        const message = await response.text();

        throw new Error(
          message || "Unable to delete selected photo"
        );
      }

      /*
       * Chỉ xóa ảnh vừa chọn khỏi giao diện.
       * Các ảnh khác vẫn giữ nguyên.
       */
      setPhotos((previousPhotos) =>
        previousPhotos.filter(
          (photo) => photo._id !== photoId
        )
      );

      setCommentInputs((previousInputs) => {
        const updatedInputs = {
          ...previousInputs,
        };

        delete updatedInputs[photoId];

        return updatedInputs;
      });
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeleteLoading("");
    }
  };

  if (loadError) {
    return (
      <Typography color="error">
        Cannot load photos: {loadError}
      </Typography>
    );
  }

  if (!photos) {
    return (
      <Typography>
        Loading photos...
      </Typography>
    );
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4">
        Photos
      </Typography>

      {photos.length === 0 && (
        <Typography>
          This user has no photos.
        </Typography>
      )}

      {photos.map((photo) => (
        <Card
          key={photo._id}
          variant="outlined"
        >
          <Box
            component="img"
            src={
              imageMap[photo.file_name] ||
              `/images/${photo.file_name}`
            }
            alt={photo.file_name}
            className="photo-image"
          />

          <CardContent>
            <Typography
              variant="subtitle2"
              color="text.secondary"
              gutterBottom
            >
              Added: {formatDate(photo.date_time)}
            </Typography>

            <Divider sx={{ mb: 2 }} />

            {photo.comments &&
            photo.comments.length > 0 ? (
              <Stack spacing={2}>
                {photo.comments.map((comment) => (
                  <Box key={comment._id}>
                    <Typography variant="body2">
                      {comment.user ? (
                        <MuiLink
                          component={Link}
                          to={`/users/${comment.user._id}`}
                          underline="hover"
                        >
                          {comment.user.first_name}{" "}
                          {comment.user.last_name}
                        </MuiLink>
                      ) : (
                        "Unknown user"
                      )}

                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                      >
                        {" "}
                        ({formatDate(comment.date_time)})
                      </Typography>
                    </Typography>

                    <Typography variant="body1">
                      {comment.comment}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Typography color="text.secondary">
                No comments for this photo.
              </Typography>
            )}

            <Divider sx={{ mt: 2, mb: 2 }} />

            {commentError && (
              <Typography
                color="error"
                sx={{ mb: 1 }}
              >
                {commentError}
              </Typography>
            )}

            <Stack spacing={1}>
              <TextField
                label="Add a comment"
                value={
                  commentInputs[photo._id] || ""
                }
                onChange={(event) => {
                  handleCommentChange(
                    photo._id,
                    event.target.value
                  );
                }}
                fullWidth
                multiline
                minRows={2}
              />

              <Button
                variant="contained"
                onClick={() => {
                  handleAddComment(photo._id);
                }}
                disabled={
                  commentLoading === photo._id
                }
                sx={{
                  alignSelf: "flex-start",
                  textTransform: "none",
                }}
              >
                {commentLoading === photo._id
                  ? "Adding..."
                  : "Add Comment"}
              </Button>
            </Stack>

            {deleteError && (
              <Typography
                color="error"
                sx={{ mt: 2 }}
              >
                {deleteError}
              </Typography>
            )}

            <Button
              color="error"
              variant="outlined"
              onClick={() => {
                handleDeletePhoto(photo._id);
              }}
              disabled={
                deleteLoading === photo._id
              }
              sx={{
                mt: 2,
                textTransform: "none",
              }}
            >
              {deleteLoading === photo._id
                ? "Deleting..."
                : "Delete Photo"}
            </Button>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}

export default UserPhotos;