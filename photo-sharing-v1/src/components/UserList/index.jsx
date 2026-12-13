import React, { useEffect, useState } from "react";
import {
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserList() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchModel("/user/list")
      .then((data) => {
        setUsers(data);
      })
      .catch((requestError) => {
        setError(requestError.message);
      });
  }, []);

  if (error) {
    return (
      <Typography color="error">
        Cannot load users: {error}
      </Typography>
    );
  }

  if (!users) {
    return (
      <Typography>
        Loading users...
      </Typography>
    );
  }

  return (
    <div>
      <Typography variant="h6" gutterBottom>
        Users
      </Typography>

      <List component="nav" disablePadding>
        {users.map((user) => (
          <React.Fragment key={user._id}>
            <ListItemButton
              component={Link}
              to={`/users/${user._id}`}
            >
              <ListItemText
                primary={`${user.first_name} ${user.last_name}`}
              />
            </ListItemButton>

            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}

export default UserList;