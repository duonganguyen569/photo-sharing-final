import "./App.css";

import React, { useState } from "react";
import {
  Grid,
  Paper,
  Typography,
} from "@mui/material";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  return (
    <Router>
      <AppContent
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
      />
    </Router>
  );
}

function AppContent({ currentUser, setCurrentUser }) {
  const navigate = useNavigate();

  const handleLogin = (user) => {
    setCurrentUser(user);
    navigate(`/users/${user._id}`);
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/admin/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setCurrentUser(null);
      navigate("/");
    }
  };

  return (
    <div>
      <TopBar
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <div className="main-topbar-buffer" />

      {!currentUser ? (
        <LoginRegister onLogin={handleLogin} />
      ) : (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <Paper className="main-grid-item">
              <UserList />
            </Paper>
          </Grid>

          <Grid item xs={12} sm={9}>
            <Paper className="main-grid-item content-grid-item">
              <Routes>
                <Route
                  path="/users/:userId"
                  element={<UserDetail />}
                />

                <Route
                  path="/photos/:userId"
                  element={<UserPhotos />}
                />

                <Route
                  path="/users"
                  element={
                    <Typography variant="h6">
                      Select a user to view their profile.
                    </Typography>
                  }
                />

                <Route
                  path="/"
                  element={
                    <Navigate
                      to={`/users/${currentUser._id}`}
                      replace
                    />
                  }
                />

                <Route
                  path="*"
                  element={
                    <Navigate
                      to={`/users/${currentUser._id}`}
                      replace
                    />
                  }
                />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      )}
    </div>
  );
}

export default App;