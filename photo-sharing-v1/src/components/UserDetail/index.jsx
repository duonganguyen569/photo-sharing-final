import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import { Link, useParams } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setUser(null);
    setError("");

    fetchModel(`/user/${userId}`)
      .then((data) => {
        setUser(data);
      })
      .catch((requestError) => {
        setError(requestError.message);
      });
  }, [userId]);

  if (error) {
    return (
      <Typography color="error">
        Cannot load user: {error}
      </Typography>
    );
  }

  if (!user) {
    return <Typography>Loading user...</Typography>;
  }

  return (
    <Card elevation={0}>
      <CardContent>
        <Typography variant="h4" gutterBottom>
          {user.first_name} {user.last_name}
        </Typography>

        <Stack spacing={1} sx={{ mt: 2 }}>
          <Typography>
            <strong>Location:</strong> {user.location}
          </Typography>

          <Typography>
            <strong>Occupation:</strong> {user.occupation}
          </Typography>

          <Typography>
            <strong>Description:</strong> {user.description}
          </Typography>
        </Stack>

        <Button
          component={Link}
          to={`/photos/${user._id}`}
          variant="contained"
          sx={{ mt: 3 }}
        >
          View Photos
        </Button>
      </CardContent>
    </Card>
  );
}

export default UserDetail;