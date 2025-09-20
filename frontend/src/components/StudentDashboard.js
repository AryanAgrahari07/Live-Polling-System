"use client"

import { useState, useEffect } from "react"
import { useSocket } from "../context/SocketContext"
import { useAuth } from "../hooks/useAuth"
import { useAppDispatch, useAppSelector } from "../store/hooks"
import {
  setCurrentPoll,
  setPollResults,
} from "../store/slices/pollSlice"
import { setParticipants } from "../store/slices/participantsSlice"
import { addMessage, toggleChat } from "../store/slices/chatSlice"
import Header from "./Header"
import ParticipantsList from "./ParticipantsList"
import Chat from "./Chat"
import Timer from "./Timer"
import PollOption from "./PollOption"
import LoadingSpinner from "./LoadingSpinner"

const StudentDashboard = () => {
  const { user, logout } = useAuth()
  const { socket, connected } = useSocket()
  const dispatch = useAppDispatch()
  
  // Redux state
  const { currentPoll, pollResults } = useAppSelector((state) => state.poll)
  const { participants } = useAppSelector((state) => state.participants)
  const { isOpen: showChat } = useAppSelector((state) => state.chat)
  
  // Local state
  const [selectedAnswer, setSelectedAnswer] = useState("")
  const [hasAnswered, setHasAnswered] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!socket || !user) return

    // Join as student
    socket.emit("join", { name: user.name, role: user.role })

    // Listen for socket events
    socket.on("current-state", (state) => {
      dispatch(setCurrentPoll(state.currentPoll))
      dispatch(setParticipants(state.participants || []))
      dispatch(setPollResults(state.pollResults || {}))

      // Check if current user has already answered
      const currentUserParticipant = state.participants?.find((p) => p.name === user.name)
      setHasAnswered(currentUserParticipant?.answered || false)

      setIsLoading(false)
    })

    socket.on("participants-updated", (updatedParticipants) => {
      dispatch(setParticipants(updatedParticipants))

      // Update answered status
      const currentUserParticipant = updatedParticipants.find((p) => p.name === user.name)
      setHasAnswered(currentUserParticipant?.answered || false)
    })

    socket.on("new-poll", (poll) => {
      dispatch(setCurrentPoll(poll))
      setSelectedAnswer("")
      setHasAnswered(false)
      dispatch(setPollResults({}))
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
      socket.off("new-poll")
      socket.off("live-results")
      socket.off("poll-ended")
      socket.off("timer-update")
      socket.off("chat-message")
      socket.off("connect")
    }
  }, [socket, user, currentPoll])

  const submitAnswer = () => {
    if (!selectedAnswer || hasAnswered || !currentPoll?.active) return

    socket.emit("submit-answer", selectedAnswer)
    setHasAnswered(true)
  }

  const handleOptionSelect = (optionText) => {
    if (hasAnswered || !currentPoll?.active) return
    setSelectedAnswer(optionText)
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
      <Header title="Student Dashboard" user={user} onLogout={logout} />

      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px", marginTop: "24px" }}>
          {/* Main Content */}
          <div>
            {!currentPoll && (
              <div className="card" style={{ textAlign: "center", padding: "40px" }}>
                <h2 style={{ marginBottom: "16px", color: "var(--dark-gray)" }}>Intervue Poll</h2>
                <p style={{ color: "var(--medium-gray)", marginBottom: "24px", fontSize: "18px" }}>
                  Wait for the teacher to ask questions...
                </p>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 24px",
                    background: "var(--light-gray)",
                    borderRadius: "8px",
                    color: "var(--medium-gray)",
                  }}
                >
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "var(--warning)",
                      animation: "pulse 2s infinite",
                    }}
                  />
                  Waiting for question...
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
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Timer
                        duration={currentPoll.timeLimit}
                        isActive={currentPoll.active && !hasAnswered}
                        onTimeUp={() => {
                          setCurrentPoll({ ...currentPoll, active: false })
                        }}
                      />
                      {hasAnswered && (
                        <span style={{ 
                          fontSize: "12px", 
                          color: "var(--success)", 
                          fontWeight: "600",
                          background: "var(--light-success)",
                          padding: "4px 8px",
                          borderRadius: "4px"
                        }}>
                          ✓ Answered
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <p style={{ fontSize: "18px", fontWeight: "600", marginBottom: "24px", color: "var(--dark-gray)" }}>
                  {currentPoll.question}
                </p>

                {/* Show options for answering or results */}
                <div style={{ marginBottom: "24px" }}>
                  {currentPoll.active && !hasAnswered ? (
                    // Show answering interface
                    <>
                      {currentPoll.options.map((option, index) => (
                        <PollOption
                          key={index}
                          option={option.text}
                          selected={selectedAnswer === option.text}
                          onClick={() => handleOptionSelect(option.text)}
                        />
                      ))}

                      <div style={{ marginTop: "24px", textAlign: "center" }}>
                        <button
                          className="btn btn-primary"
                          onClick={submitAnswer}
                          disabled={!selectedAnswer}
                          style={{
                            opacity: !selectedAnswer ? 0.5 : 1,
                            cursor: !selectedAnswer ? "not-allowed" : "pointer",
                            padding: "12px 32px",
                          }}
                        >
                          Submit
                        </button>
                      </div>
                    </>
                  ) : (
                    // Show results or waiting state
                    <>
                      {Object.keys(pollResults).length > 0 ? (
                        // Show results
                        currentPoll.options.map((option, index) => {
                          const voteCount = pollResults[option.text] || 0
                          const totalVotes = Object.values(pollResults).reduce((a, b) => a + b, 0)
                          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0

                          return (
                            <PollOption
                              key={index}
                              option={option.text}
                              showResults={true}
                              percentage={percentage}
                              voteCount={voteCount}
                              totalVotes={totalVotes}
                            />
                          )
                        })
                      ) : hasAnswered ? (
                        // Show waiting for results
                        <div style={{ textAlign: "center", padding: "40px" }}>
                          <div
                            style={{
                              width: "60px",
                              height: "60px",
                              border: "4px solid var(--light-gray)",
                              borderTop: "4px solid var(--primary-purple)",
                              borderRadius: "50%",
                              animation: "spin 1s linear infinite",
                              margin: "0 auto 16px",
                            }}
                          />
                          <p style={{ color: "var(--medium-gray)", fontSize: "16px" }}>
                            Answer submitted! Waiting for other students...
                          </p>
                        </div>
                      ) : (
                        // Show poll ended message
                        <div style={{ textAlign: "center", padding: "40px" }}>
                          <p style={{ color: "var(--medium-gray)", fontSize: "16px" }}>
                            Poll has ended. Wait for the teacher to ask a new question.
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {!currentPoll.active && Object.keys(pollResults).length > 0 && (
                  <div style={{ textAlign: "center", marginTop: "24px" }}>
                    <p style={{ color: "var(--medium-gray)", fontSize: "14px" }}>
                      Wait for the teacher to ask a new question...
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <ParticipantsList participants={participants} currentUser={user} />
          </div>
        </div>
      </div>

      {/* Chat Component */}
      <Chat isOpen={showChat} onToggle={() => dispatch(toggleChat())} />

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default StudentDashboard
