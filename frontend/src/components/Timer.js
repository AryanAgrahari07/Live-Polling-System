"use client"

import { useState, useEffect } from "react"
import { useSocket } from "../context/SocketContext"

const Timer = ({ duration, onTimeUp, isActive }) => {
  const { socket } = useSocket()
  const [timeLeft, setTimeLeft] = useState(duration)

  useEffect(() => {
    setTimeLeft(duration)
  }, [duration])

  useEffect(() => {
    if (!socket || !isActive) return

    // Listen for timer updates from server
    const handleTimerUpdate = (data) => {
      setTimeLeft(data.remaining)
      if (data.remaining <= 0) {
        onTimeUp()
      }
    }

    socket.on("timer-update", handleTimerUpdate)

    return () => {
      socket.off("timer-update", handleTimerUpdate)
    }
  }, [socket, isActive, onTimeUp])

  // Fallback local timer in case server updates don't work
  useEffect(() => {
    if (!isActive) {
      // Reset timer when not active
      setTimeLeft(duration)
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isActive, onTimeUp, duration])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getTimerColor = () => {
    const percentage = (timeLeft / duration) * 100
    if (percentage <= 20) return "var(--error)"
    if (percentage <= 50) return "var(--warning)"
    return "var(--primary-purple)"
  }

  const getProgressPercentage = () => {
    return ((duration - timeLeft) / duration) * 100
  }

  return (
    <div className="timer" style={{ color: getTimerColor() }}>
      <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: "8px" }}>
        {/* Circular progress indicator */}
        <div style={{ position: "relative", width: "24px", height: "24px" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" style={{ transform: "rotate(-90deg)" }}>
            {/* Background circle */}
            <circle cx="12" cy="12" r="10" fill="none" stroke="var(--light-gray)" strokeWidth="2" />
            {/* Progress circle */}
            <circle
              cx="12"
              cy="12"
              r="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray={`${2 * Math.PI * 10}`}
              strokeDashoffset={`${2 * Math.PI * 10 * (1 - getProgressPercentage() / 100)}`}
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
          </svg>
          {/* Clock icon in center */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              fontSize: "10px",
            }}
          >
            ⏱
          </div>
        </div>

        <span style={{ fontWeight: "600", fontSize: "16px" }}>{formatTime(timeLeft)}</span>

        {timeLeft <= 10 && timeLeft > 0 && (
          <span
            style={{
              fontSize: "12px",
              color: "var(--error)",
              animation: "pulse 1s infinite",
              fontWeight: "600",
            }}
          >
            Hurry up!
          </span>
        )}
      </div>
    </div>
  )
}

export default Timer
