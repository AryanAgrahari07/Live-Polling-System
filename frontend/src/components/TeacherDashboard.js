"use client"

import { useState, useEffect } from "react"
import { useSocket } from "../context/SocketContext"
import { useAuth } from "../hooks/useAuth"
import { useAppDispatch, useAppSelector } from "../store/hooks"
import {
  setCurrentPoll,
  setPollResults,
  setPollHistory,
  setCreatingPoll,
  setTimeLimit,
  setQuestion,
  setOptions,
  updateOption,
  addOption,
  removeOption,
  resetPollForm,
} from "../store/slices/pollSlice"
import { setParticipants } from "../store/slices/participantsSlice"
import { addMessage, toggleChat } from "../store/slices/chatSlice"
import Header from "./Header"
import ParticipantsList from "./ParticipantsList"
import Chat from "./Chat"
import PollHistory from "./PollHistory"
import Timer from "./Timer"
import PollOption from "./PollOption"
import LoadingSpinner from "./LoadingSpinner"

const TeacherDashboard = () => {
  const { user, logout } = useAuth()
  const { socket, connected } = useSocket()
  const dispatch = useAppDispatch()
  
  // Redux state
  const { currentPoll, pollResults, question, options, timeLimit, isCreatingPoll } = useAppSelector((state) => state.poll)
  const { participants } = useAppSelector((state) => state.participants)
  const { isOpen: showChat } = useAppSelector((state) => state.chat)
  
  // Local state
  const [showHistory, setShowHistory] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!socket || !user) return

    // Join as teacher
    socket.emit("join", { name: user.name, role: user.role })

    // Listen for socket events
    socket.on("current-state", (state) => {
      dispatch(setCurrentPoll(state.currentPoll))
      dispatch(setParticipants(state.participants || []))
      dispatch(setPollResults(state.pollResults || {}))
      setIsLoading(false)
    })

    socket.on("participants-updated", (updatedParticipants) => {
      dispatch(setParticipants(updatedParticipants))
    })

    socket.on("live-results", (results) => {
      dispatch(setPollResults(results.results))
    })

    socket.on("poll-ended", (results) => {
      dispatch(setPollResults(results.results))
      if (currentPoll) {
        dispatch(setCurrentPoll({ ...currentPoll, active: false }))
      }
    })

    socket.on("timer-update", (data) => {
      // Timer updates are handled by the Timer component
      // This is just to ensure we're listening to the event
    })

    socket.on("chat-message", (message) => {
      dispatch(addMessage(message))
    })

    // Handle reconnection
    socket.on("connect", () => {
      if (user) {
        socket.emit("reconnect-user", { name: user.name, role: user.role })
      }
    })

    return () => {
      socket.off("current-state")
      socket.off("participants-updated")
      socket.off("live-results")
      socket.off("poll-ended")
      socket.off("timer-update")
      socket.off("chat-message")
      socket.off("connect")
    }
  }, [socket, user, currentPoll])

  const addOptionHandler = () => {
    dispatch(addOption())
  }

  const removeOptionHandler = (index) => {
    dispatch(removeOption(index))
  }

  const updateOptionHandler = (index, field, value) => {
    dispatch(updateOption({ index, field, value }))
  }

  const createPoll = () => {
    if (!question.trim() || options.some((opt) => !opt.text.trim())) {
      alert("Please fill in all fields")
      return
    }

    const pollData = {
      question: question.trim(),
      options: options.filter((opt) => opt.text.trim()),
      timeLimit,
      id: Date.now(),
    }

    socket.emit("create-poll", pollData)
    dispatch(setCurrentPoll({ ...pollData, active: true }))
    dispatch(setPollResults({}))
    dispatch(setCreatingPoll(false))
    dispatch(resetPollForm())
  }

  const kickStudent = (studentSocketId) => {
    socket.emit("kick-student", studentSocketId)
  }

  const canCreateNewPoll = () => {
    if (!currentPoll) return true
    if (!currentPoll.active) return true

    const students = participants.filter((p) => p.role === "student")
    const answeredStudents = students.filter((p) => p.answered)
    return answeredStudents.length === students.length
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
        <LoadingSpinner message="Loading dashboard..." />
      </div>
    )
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--light-gray)" }}>
      <Header title="Teacher Dashboard" user={user} onLogout={logout} />

      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px", marginTop: "24px" }}>
          {/* Main Content */}
          <div>
            {/* Current Poll or Create Poll */}
            {!currentPoll && !isCreatingPoll && (
              <div className="card" style={{ textAlign: "center", padding: "40px" }}>
                <h2 style={{ marginBottom: "16px", color: "var(--dark-gray)" }}>Ready to Start Polling?</h2>
                <p style={{ color: "var(--medium-gray)", marginBottom: "24px" }}>
                  Create your first poll to engage with your students
                </p>
                <button className="btn btn-primary" onClick={() => dispatch(setCreatingPoll(true))}>
                  Ask a new question
                </button>
              </div>
            )}

            {isCreatingPoll && (
              <div className="card">
                <h2 style={{ marginBottom: "24px", color: "var(--dark-gray)" }}>Create New Poll</h2>

                <div style={{ marginBottom: "24px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      fontWeight: "500",
                      color: "var(--dark-gray)",
                    }}
                  >
                    Enter your question
                  </label>
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => dispatch(setQuestion(e.target.value))}
                    placeholder="What would you like to ask?"
                    className="input"
                  />
                </div>

                <div style={{ marginBottom: "24px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "16px",
                    }}
                  >
                    <label style={{ fontWeight: "500", color: "var(--dark-gray)" }}>Options</label>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <label style={{ fontSize: "14px", color: "var(--medium-gray)" }}>Time Limit:</label>
                      <select
                        value={timeLimit}
                        onChange={(e) => dispatch(setTimeLimit(Number(e.target.value)))}
                        style={{
                          padding: "4px 8px",
                          border: "1px solid var(--light-gray)",
                          borderRadius: "4px",
                          fontSize: "14px",
                        }}
                      >
                        <option value={30}>30 seconds</option>
                        <option value={60}>60 seconds</option>
                        <option value={90}>90 seconds</option>
                        <option value={120}>2 minutes</option>
                      </select>
                    </div>
                  </div>

                  {options.map((option, index) => (
                    <div
                      key={index}
                      style={{ display: "flex", gap: "12px", marginBottom: "12px", alignItems: "center" }}
                    >
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) => updateOptionHandler(index, "text", e.target.value)}
                        placeholder={`Option ${index + 1}`}
                        className="input"
                        style={{ flex: 1, margin: 0 }}
                      />
                      <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "14px" }}>
                        <input
                          type="checkbox"
                          checked={option.isCorrect}
                          onChange={(e) => updateOptionHandler(index, "isCorrect", e.target.checked)}
                        />
                        Correct
                      </label>
                      {options.length > 2 && (
                        <button
                          className="btn btn-danger"
                          onClick={() => removeOptionHandler(index)}
                          style={{ padding: "8px 12px", fontSize: "12px" }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}

                  {options.length < 6 && (
                    <button
                      className="btn btn-secondary"
                      onClick={addOptionHandler}
                      style={{ marginTop: "8px", fontSize: "14px", padding: "8px 16px" }}
                    >
                      + Add More Option
                    </button>
                  )}
                </div>

                <div style={{ display: "flex", gap: "12px" }}>
                  <button className="btn btn-secondary" onClick={() => dispatch(setCreatingPoll(false))} style={{ flex: 1 }}>
                    Cancel
                  </button>
                  <button className="btn btn-primary" onClick={createPoll} style={{ flex: 2 }}>
                    Create Poll
                  </button>
                </div>
              </div>
            )}

            {currentPoll && (
              <div className="card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "16px",
                  }}
                >
                  <h2 style={{ color: "var(--dark-gray)" }}>Question</h2>
                  {currentPoll.active && (
                    <Timer
                      duration={currentPoll.timeLimit}
                      isActive={currentPoll.active}
                      onTimeUp={() => {
                        setCurrentPoll({ ...currentPoll, active: false })
                      }}
                    />
                  )}
                </div>

                <p style={{ fontSize: "18px", fontWeight: "600", marginBottom: "24px", color: "var(--dark-gray)" }}>
                  {currentPoll.question}
                </p>

                <div style={{ marginBottom: "24px" }}>
                  {currentPoll.options.map((option, index) => {
                    const voteCount = pollResults[option.text] || 0
                    const totalVotes = Object.values(pollResults).reduce((a, b) => a + b, 0)
                    const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0

                    return (
                      <PollOption
                        key={index}
                        option={option.text}
                        showResults={!currentPoll.active || Object.keys(pollResults).length > 0}
                        percentage={percentage}
                        voteCount={voteCount}
                        totalVotes={totalVotes}
                      />
                    )
                  })}
                </div>

                <div style={{ display: "flex", gap: "12px" }}>
                  {canCreateNewPoll() && (
                    <button className="btn btn-primary" onClick={() => dispatch(setCreatingPoll(true))}>
                      Ask a new question
                    </button>
                  )}
                  <button className="btn btn-secondary" onClick={() => setShowHistory(true)}>
                    View Poll History
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <ParticipantsList participants={participants} currentUser={user} onKickOut={kickStudent} />
          </div>
        </div>
      </div>

      {/* Chat Component */}
      <Chat isOpen={showChat} onToggle={() => dispatch(toggleChat())} />

      {/* Poll History Modal */}
      <PollHistory isOpen={showHistory} onClose={() => setShowHistory(false)} />
    </div>
  )
}

export default TeacherDashboard
