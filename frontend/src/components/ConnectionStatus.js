"use client"

import { useSocket } from "../context/SocketContext"

const ConnectionStatus = () => {
  const { connected, reconnecting } = useSocket()

  if (connected) return null

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        background: reconnecting ? "var(--warning)" : "var(--error)",
        color: "white",
        padding: "8px 16px",
        textAlign: "center",
        fontSize: "14px",
        fontWeight: "500",
        zIndex: 9999,
      }}
    >
      {reconnecting ? "Reconnecting to server..." : "Connection lost. Please check your internet connection."}
    </div>
  )
}

export default ConnectionStatus
