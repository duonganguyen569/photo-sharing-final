import React, { useRef, useState } from "react";
import {
  AppBar,
  Button,
  Toolbar,
  Typography,
} from "@mui/material";

import "./styles.css";

function TopBar({ currentUser, onLogout }) {
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleChoosePhoto = () => {
    setUploadError("");

    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUploadPhoto = async (event) => {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    setUploading(true);
    setUploadError("");

    const formData = new FormData();
    formData.append("photo", file);

    try {
      const response = await fetch("/photos/new", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Upload failed");
      }

      const uploadedPhoto = await response.json();

      window.alert("Photo uploaded successfully.");

      // Gửi thông báo cho UserPhotos cập nhật ảnh mới
      window.dispatchEvent(
        new CustomEvent("photoUploaded", {
          detail: uploadedPhoto,
        })
      );
    } catch (error) {
      setUploadError(error.message);
    } finally {
      setUploading(false);

      // Cho phép chọn lại cùng một file nếu cần
      event.target.value = "";
    }
  };

  return (
    <AppBar
      className="topbar-appBar"
      position="absolute"
    >
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography variant="h6">
          Nguyễn Đình An Dương
        </Typography>

        <div>
          {currentUser ? (
            <>
              <Typography
                component="span"
                variant="body1"
                sx={{ mr: 2 }}
              >
                Hi {currentUser.first_name}
              </Typography>

              <Button
                color="inherit"
                onClick={handleChoosePhoto}
                disabled={uploading}
                sx={{
                  textTransform: "none",
                  mr: 1,
                }}
              >
                {uploading ? "Uploading..." : "Add Photo"}
              </Button>

              <Button
                color="inherit"
                onClick={onLogout}
                sx={{
                  textTransform: "none",
                }}
              >
                Logout
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadPhoto}
                style={{ display: "none" }}
              />

              {uploadError && (
                <Typography
                  component="span"
                  variant="caption"
                  sx={{
                    ml: 2,
                    color: "#ffdddd",
                  }}
                >
                  {uploadError}
                </Typography>
              )}
            </>
          ) : (
            <Typography variant="body1">
              Please Login
            </Typography>
          )}
        </div>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;