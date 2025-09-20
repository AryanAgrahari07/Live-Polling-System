"use client"

import { createContext, useContext, useEffect, useState } from "react"
import io from "socket.io-client"

const SocketContext = createContext()

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider")
  }
  return context
}

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [reconnecting, setReconnecting] = useState(false)

  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_BACKEND_URL || "http://localhost:5000", {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 20000,
    })

    newSocket.on("connect", () => {
      setConnected(true)
      setReconnecting(false)
      console.log("Connected to server")
    })

    newSocket.on("disconnect", () => {
      setConnected(false)
      console.log("Disconnected from server")
    })

    newSocket.on("reconnect", (attemptNumber) => {
      console.log("Reconnected after", attemptNumber, "attempts")
      setReconnecting(false)
    })

    newSocket.on("reconnect_attempt", (attemptNumber) => {
      console.log("Reconnection attempt", attemptNumber)
      setReconnecting(true)
    })

    newSocket.on("reconnect_error", (error) => {
      console.error("Reconnection error:", error)
    })

    newSocket.on("reconnect_failed", () => {
      console.error("Failed to reconnect")
      setReconnecting(false)
    })

    newSocket.on("connect_error", (error) => {
      console.error("Connection error:", error)
      setConnected(false)
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [])

  return <SocketContext.Provider value={{ socket, connected, reconnecting }}>{children}</SocketContext.Provider>
}
