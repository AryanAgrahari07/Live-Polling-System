"use client"

import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useSocket } from "../context/SocketContext"
import { useAppDispatch, useAppSelector } from "../store/hooks"
import { setUser, setLoading, logout } from "../store/slices/authSlice"
import { setKickedOutData } from "../store/slices/kickedOutSlice"

export const useAuth = () => {
  const dispatch = useAppDispatch()
  const { user, isLoading, isAuthenticated } = useAppSelector((state) => state.auth)
  const navigate = useNavigate()
  const { socket } = useSocket()

  useEffect(() => {
    // Check for stored user data
    const storedUser = localStorage.getItem("pollUser")
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        dispatch(setUser(userData))
      } catch (error) {
        console.error("Error parsing stored user data:", error)
        localStorage.removeItem("pollUser")
      }
    }
    dispatch(setLoading(false))
  }, [dispatch])

  useEffect(() => {
    if (!socket) return

    // Listen for kicked out event
    socket.on("kicked-out", (kickData) => {
      console.log('🚫 Student kicked out, data:', kickData)
      if (kickData) {
        dispatch(setKickedOutData(kickData))
      }
      logoutUser()
      navigate("/kicked-out")
    })

    return () => {
      socket.off("kicked-out")
    }
  }, [socket, navigate])

  const login = (userData) => {
    dispatch(setUser(userData))
    localStorage.setItem("pollUser", JSON.stringify(userData))
  }

  const logoutUser = () => {
    dispatch(logout())
    if (socket) {
      socket.disconnect()
    }
    navigate("/")
  }

  return {
    user,
    isLoading,
    login,
    logout: logoutUser,
    isAuthenticated,
  }
}
