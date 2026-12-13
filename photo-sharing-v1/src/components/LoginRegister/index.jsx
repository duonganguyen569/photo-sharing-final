import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

function LoginRegister({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);

  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerForm, setRegisterForm] = useState({
    login_name: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const updateRegisterField = (field, value) => {
    setRegisterForm((previousForm) => ({
      ...previousForm,
      [field]: value,
    }));
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const switchToRegister = () => {
    clearMessages();
    setIsRegistering(true);
  };

  const switchToLogin = () => {
    clearMessages();
    setIsRegistering(false);
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    clearMessages();

    if (!loginName.trim()) {
      setError("Please enter your login name.");
      return;
    }

    if (!loginPassword) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          login_name: loginName.trim(),
          password: loginPassword,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Login failed");
      }

      const user = await response.json();

      setLoginPassword("");
      onLogin(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    clearMessages();

    if (!registerForm.login_name.trim()) {
      setError("Login name is required.");
      return;
    }

    if (!registerForm.password) {
      setError("Password is required.");
      return;
    }

    if (
      registerForm.password !==
      registerForm.confirm_password
    ) {
      setError("Passwords do not match.");
      return;
    }

    if (!registerForm.first_name.trim()) {
      setError("First name is required.");
      return;
    }

    if (!registerForm.last_name.trim()) {
      setError("Last name is required.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          login_name: registerForm.login_name.trim(),
          password: registerForm.password,
          first_name: registerForm.first_name.trim(),
          last_name: registerForm.last_name.trim(),
          location: registerForm.location.trim(),
          description: registerForm.description.trim(),
          occupation: registerForm.occupation.trim(),
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Registration failed");
      }

      setSuccess(
        "Registration successful. Please log in."
      );

      setLoginName(registerForm.login_name.trim());

      setRegisterForm({
        login_name: "",
        password: "",
        confirm_password: "",
        first_name: "",
        last_name: "",
        location: "",
        description: "",
        occupation: "",
      });

      setIsRegistering(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        maxWidth: isRegistering ? 650 : 450,
        margin: "40px auto",
        padding: 2,
      }}
    >
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            {isRegistering ? "Register" : "Login"}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          {!isRegistering ? (
            <form onSubmit={handleLogin}>
              <Stack spacing={2}>
                <TextField
                  label="Login name"
                  value={loginName}
                  onChange={(event) => {
                    setLoginName(event.target.value);
                  }}
                  fullWidth
                  autoComplete="username"
                />

                <TextField
                  label="Password"
                  type="password"
                  value={loginPassword}
                  onChange={(event) => {
                    setLoginPassword(event.target.value);
                  }}
                  fullWidth
                  autoComplete="current-password"
                />

                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{ textTransform: "none" }}
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>

                <Divider />

                <Typography
                  variant="body2"
                  align="center"
                >
                  No account?{" "}
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={switchToRegister}
                  >
                    Register
                  </Link>
                </Typography>
              </Stack>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <Stack spacing={2}>
                <TextField
                  label="Login name"
                  value={registerForm.login_name}
                  onChange={(event) => {
                    updateRegisterField(
                      "login_name",
                      event.target.value
                    );
                  }}
                  fullWidth
                />

                <TextField
                  label="Password"
                  type="password"
                  value={registerForm.password}
                  onChange={(event) => {
                    updateRegisterField(
                      "password",
                      event.target.value
                    );
                  }}
                  fullWidth
                  autoComplete="new-password"
                />

                <TextField
                  label="Confirm password"
                  type="password"
                  value={registerForm.confirm_password}
                  onChange={(event) => {
                    updateRegisterField(
                      "confirm_password",
                      event.target.value
                    );
                  }}
                  fullWidth
                  autoComplete="new-password"
                />

                <TextField
                  label="First name"
                  value={registerForm.first_name}
                  onChange={(event) => {
                    updateRegisterField(
                      "first_name",
                      event.target.value
                    );
                  }}
                  fullWidth
                />

                <TextField
                  label="Last name"
                  value={registerForm.last_name}
                  onChange={(event) => {
                    updateRegisterField(
                      "last_name",
                      event.target.value
                    );
                  }}
                  fullWidth
                />

                <TextField
                  label="Location"
                  value={registerForm.location}
                  onChange={(event) => {
                    updateRegisterField(
                      "location",
                      event.target.value
                    );
                  }}
                  fullWidth
                />

                <TextField
                  label="Description"
                  value={registerForm.description}
                  onChange={(event) => {
                    updateRegisterField(
                      "description",
                      event.target.value
                    );
                  }}
                  fullWidth
                  multiline
                  minRows={2}
                />

                <TextField
                  label="Occupation"
                  value={registerForm.occupation}
                  onChange={(event) => {
                    updateRegisterField(
                      "occupation",
                      event.target.value
                    );
                  }}
                  fullWidth
                />

                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{ textTransform: "none" }}
                >
                  {loading ? "Registering..." : "Register Me"}
                </Button>

                <Divider />

                <Typography
                  variant="body2"
                  align="center"
                >
                  Already have an account?{" "}
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={switchToLogin}
                  >
                    Login
                  </Link>
                </Typography>
              </Stack>
            </form>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default LoginRegister;