import { useState } from "react";
import {
  startRegistration,
  startAuthentication,
} from "@simplewebauthn/browser";

export default function Home() {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleRegister = async () => {
    if (!username.trim()) {
      setMessage("Please enter a username");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      // Get registration options
      const optionsRes = await fetch("/api/auth/register-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() }),
      });

      if (!optionsRes.ok) {
        throw new Error("Failed to get registration options");
      }

      const options = await optionsRes.json();

      // Start WebAuthn registration
      const response = await startRegistration(options);

      // Verify registration
      const verifyRes = await fetch("/api/auth/register-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          response,
          username: username.trim(),
          challenge: options.challenge,
        }),
      });

      if (!verifyRes.ok) {
        throw new Error("Registration verification failed");
      }

      const result = await verifyRes.json();

      if (result.verified) {
        setUser(result.user);
        setMessage("Registration successful!");
      } else {
        setMessage("Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      setMessage(`Registration failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!username.trim()) {
      setMessage("Please enter a username");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      // Get authentication options
      const optionsRes = await fetch("/api/auth/login-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() }),
      });

      if (!optionsRes.ok) {
        throw new Error("Failed to get authentication options");
      }

      const options = await optionsRes.json();

      // Start WebAuthn authentication
      const response = await startAuthentication(options);

      // Verify authentication
      const verifyRes = await fetch("/api/auth/login-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          response,
          username: username.trim(),
          challenge: options.challenge,
        }),
      });

      if (!verifyRes.ok) {
        throw new Error("Authentication verification failed");
      }

      const result = await verifyRes.json();

      if (result.verified) {
        setUser(result.user);
        setMessage("Login successful!");
      } else {
        setMessage("Login failed");
      }
    } catch (error) {
      console.error("Authentication error:", error);
      setMessage(`Login failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setMessage("Logged out successfully");
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "400px", margin: "0 auto" }}>
      <h1>WebAuthn Demo</h1>

      {!user ? (
        <div>
          <div style={{ marginBottom: "1rem" }}>
            <label>
              Username:
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  marginLeft: "0.5rem",
                  padding: "0.5rem",
                  width: "200px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
            </label>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <button
              onClick={handleRegister}
              disabled={loading}
              style={{
                padding: "0.5rem 1rem",
                marginRight: "0.5rem",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Processing..." : "Register"}
            </button>

            <button
              onClick={handleLogin}
              disabled={loading}
              style={{
                padding: "0.5rem 1rem",
                backgroundColor: "#28a745",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Processing..." : "Login"}
            </button>
          </div>
        </div>
      ) : (
        <div>
          <h2>Welcome, {user.username}!</h2>
          <p>You are successfully authenticated using WebAuthn.</p>
          <button
            onClick={handleLogout}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      )}

      {message && (
        <div
          style={{
            marginTop: "1rem",
            padding: "0.5rem",
            backgroundColor: "#f8f9fa",
            border: "1px solid #dee2e6",
            borderRadius: "4px",
          }}
        >
          {message}
        </div>
      )}
    </div>
  );
}
