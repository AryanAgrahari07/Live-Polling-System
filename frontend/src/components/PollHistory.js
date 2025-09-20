"use client"

import { useState, useEffect } from "react"
import { useSocket } from "../context/SocketContext"
import { useAppDispatch, useAppSelector } from "../store/hooks"
import { setPollHistory } from "../store/slices/pollSlice"
import PollOption from "./PollOption"

// Utility function to format dates safely
const formatDate = (dateStr) => {
  if (!dateStr) return 'Unknown date'
  const date = new Date(dateStr)
  return isNaN(date.getTime()) ? 'Invalid date' : date.toLocaleString()
}

const PollHistory = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch()
  const { pollHistory } = useAppSelector((state) => state.poll)
  const { socket } = useSocket()

  useEffect(() => {
    if (!socket || !isOpen) return

    socket.emit("get-poll-history")

    socket.on("poll-history", (history) => {
      console.log('📊 Received poll history:', history)
      dispatch(setPollHistory(history))
    })

    return () => {
      socket.off("poll-history")
    }
  }, [socket, isOpen, dispatch])

  if (!isOpen) return null

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "24px",
          maxWidth: "600px",
          width: "90%",
          maxHeight: "80vh",
          overflow: "auto",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2>View Poll History</h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "var(--medium-gray)",
            }}
          >
            ×
          </button>
        </div>

        {pollHistory.length === 0 ? (
          <div style={{ textAlign: "center", color: "var(--medium-gray)", padding: "40px" }}>
            No poll history available
          </div>
        ) : (
          <div>
            {pollHistory.map((poll, index) => {
              console.log(`📋 Poll ${index + 1} data:`, poll)
              return (
              <div key={poll.id} className="card" style={{ marginBottom: "20px" }}>
                <h3 style={{ marginBottom: "16px" }}>Question {index + 1}</h3>
                <p style={{ fontSize: "18px", fontWeight: "600", marginBottom: "16px" }}>{poll.question}</p>
                <div>
                  {poll.options.map((option, optionIndex) => {
                    const voteCount = poll.results[option.text] || 0
                    const totalVotes = Object.values(poll.results).reduce((a, b) => a + b, 0)
                    const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0

                    return (
                      <PollOption
                        key={optionIndex}
                        option={option.text}
                        showResults={true}
                        percentage={percentage}
                        voteCount={voteCount}
                        totalVotes={totalVotes}
                      />
                    )
                  })}
                </div>
                <div style={{ fontSize: "12px", color: "var(--medium-gray)", marginTop: "12px" }}>
                  Created: {formatDate(poll.created_at || poll.createdAt)}
                </div>
              </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default PollHistory
