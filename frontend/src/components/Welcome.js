"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSocket } from "../context/SocketContext"
import LoadingSpinner from "./LoadingSpinner"

const Welcome = () => {
  const [selectedRole, setSelectedRole] = useState("")
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { socket, connected } = useSocket()

  const handleRoleSelect = (role) => {
    setSelectedRole(role)
  }

  const handleContinue = () => {
    if (!name.trim() || !selectedRole || !socket) return

    setIsLoading(true)

    // Join the socket room with role and name
    socket.emit("join", { name: name.trim(), role: selectedRole })

    // Store user data in localStorage
    localStorage.setItem("pollUser", JSON.stringify({ name: name.trim(), role: selectedRole }))

    // Navigate to appropriate dashboard
    setTimeout(() => {
      if (selectedRole === "teacher") {
        navigate("/teacher")
      } else {
        navigate("/student")
      }
    }, 1000)
  }

  if (!connected) {
    return (
      <div
        className="container"
        style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <LoadingSpinner message="Connecting to server..." />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div
        className="container"
        style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <LoadingSpinner message={`Setting up ${selectedRole} dashboard...`} />
      </div>
    )
  }

  return (
    <div
      className="container"
      style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      <div className="card" style={{ maxWidth: "500px", width: "100%", textAlign: "center" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "700", color: "var(--primary-purple)", marginBottom: "8px" }}>
            Intervue Poll
          </h1>
          <h2 style={{ fontSize: "24px", fontWeight: "600", color: "var(--dark-gray)", marginBottom: "16px" }}>
            Welcome to the Live Polling System
          </h2>
          <p style={{ color: "var(--medium-gray)", fontSize: "16px" }}>
            Please select the role that best describes you to begin using the live polling system
          </p>
        </div>

        {!selectedRole ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div
              className="poll-option"
              onClick={() => handleRoleSelect("student")}
              style={{
                cursor: "pointer",
                textAlign: "left",
                padding: "20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    background: "var(--primary-purple)",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "20px",
                    fontWeight: "600",
                  }}
                >
                  S
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "var(--dark-gray)" }}>
                    I'm a Student
                  </h3>
                  <p style={{ color: "var(--medium-gray)", fontSize: "14px", margin: 0 }}>
                    Submit answers and view live poll results in real-time
                  </p>
                </div>
              </div>
            </div>

            <div
              className="poll-option"
              onClick={() => handleRoleSelect("teacher")}
              style={{
                cursor: "pointer",
                textAlign: "left",
                padding: "20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    background: "var(--secondary-purple)",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontSize: "20px",
                    fontWeight: "600",
                  }}
                >
                  T
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "var(--dark-gray)" }}>
                    I'm a Teacher
                  </h3>
                  <p style={{ color: "var(--medium-gray)", fontSize: "14px", margin: 0 }}>
                    Create polls, ask questions, and monitor student responses in real-time
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: "24px" }}>
              <h3 style={{ fontSize: "20px", fontWeight: "600", marginBottom: "16px", color: "var(--dark-gray)" }}>
                Let's Get Started
              </h3>
              <p style={{ color: "var(--medium-gray)", marginBottom: "20px" }}>
                {selectedRole === "student"
                  ? "If you're a student, you'll be able to submit your answers, participate in live polls, and see how your responses compare with your classmates"
                  : "You'll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time"}
              </p>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label
                style={{
                  display: "block",
                  textAlign: "left",
                  marginBottom: "8px",
                  fontWeight: "500",
                  color: "var(--dark-gray)",
                }}
              >
                Enter your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="input"
                style={{ marginBottom: "16px" }}
              />
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setSelectedRole("")
                  setName("")
                }}
                style={{ flex: 1 }}
              >
                Back
              </button>
              <button
                className="btn btn-primary"
                onClick={handleContinue}
                disabled={!name.trim()}
                style={{
                  flex: 2,
                  opacity: !name.trim() ? 0.5 : 1,
                  cursor: !name.trim() ? "not-allowed" : "pointer",
                }}
              >
                Continue
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Welcome
