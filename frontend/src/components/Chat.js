"use client"

import { useState, useEffect, useRef } from "react"
import { useSocket } from "../context/SocketContext"
import { useAppDispatch, useAppSelector } from "../store/hooks"
import { addMessage } from "../store/slices/chatSlice"

const Chat = ({ isOpen, onToggle }) => {
  const [newMessage, setNewMessage] = useState("")
  const { socket } = useSocket()
  const dispatch = useAppDispatch()
  const { messages } = useAppSelector((state) => state.chat)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (!socket) return

    socket.on("chat-message", (message) => {
      dispatch(addMessage(message))
    })

    return () => {
      socket.off("chat-message")
    }
  }, [socket, dispatch])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = (e) => {
    e.preventDefault()
    if (newMessage.trim() && socket) {
      socket.emit("chat-message", newMessage.trim())
      setNewMessage("")
    }
  }

  if (!isOpen) {
    return (
      <button
        className="btn btn-primary"
        onClick={onToggle}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          borderRadius: "50%",
          width: "60px",
          height: "60px",
          padding: "0",
          zIndex: 1000,
        }}
      >
        💬
      </button>
    )
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Chat</span>
          <button
            onClick={onToggle}
            style={{
              background: "none",
              border: "none",
              color: "white",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
            ×
          </button>
        </div>
      </div>
      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "12px", color: "var(--medium-gray)", marginBottom: "2px" }}>
              {message.name} • {new Date(message.timestamp).toLocaleTimeString()}
            </div>
            <div style={{ fontSize: "14px" }}>{message.message}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={sendMessage} className="chat-input">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="input"
          style={{ flex: 1, margin: 0 }}
        />
        <button type="submit" className="btn btn-primary" style={{ padding: "8px 16px" }}>
          Send
        </button>
      </form>
    </div>
  )
}

export default Chat
