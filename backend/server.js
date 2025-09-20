const express = require("express")
const http = require("http")
const socketIo = require("socket.io")
const cors = require("cors")
const { pollHistoryService } = require("./lib/supabase")

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
  // Don't exit the process, just log the error
})

const app = express()
const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
})

// Middleware
app.use(cors())
app.use(express.json())

// In-memory storage
let currentPoll = null
const participants = new Map() // socketId -> {name, role, answered}
const pollResults = new Map() // option -> count
let currentTimerInterval = null // Store current timer interval

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id)

  // Join as teacher or student
  socket.on("join", (data) => {
    const { name, role } = data
    participants.set(socket.id, { name, role, answered: false, socketId: socket.id })

    console.log(`${role} joined: ${name} (${socket.id})`)

    // Send current state to new participant
    socket.emit("current-state", {
      currentPoll,
      participants: Array.from(participants.values()),
      pollResults: Object.fromEntries(pollResults),
    })

    // Broadcast updated participants list
    io.emit("participants-updated", Array.from(participants.values()))
  })

  // Teacher creates a new poll
  socket.on("create-poll", async (pollData) => {
    const teacher = participants.get(socket.id)
    if (teacher && teacher.role === "teacher") {
      if (currentPoll) {
        // Clear existing timer before creating new poll
        if (currentTimerInterval) {
          clearInterval(currentTimerInterval)
          currentTimerInterval = null
        }
        
        // Save previous poll to database
        pollHistoryService.savePoll({
          ...currentPoll,
          results: Object.fromEntries(pollResults),
          totalVotes: Array.from(pollResults.values()).reduce((a, b) => a + b, 0),
          endedAt: new Date(),
        }).catch(error => {
          console.error('Failed to save poll to database:', error)
        })
      }

      const pollId = Date.now()
      const startTime = Date.now()
      
      currentPoll = {
        ...pollData,
        id: pollId,
        createdAt: new Date(),
        timeLimit: pollData.timeLimit || 60,
        active: true,
        startTime: startTime,
      }

      // Reset poll results and participant answers
      pollResults.clear()
      pollData.options.forEach((option) => {
        pollResults.set(option.text, 0)
      })

      // Reset answered status for all participants
      participants.forEach((participant, socketId) => {
        participant.answered = false
      })

      console.log(`Poll created: ${pollData.question}`)

      // Broadcast new poll to all participants with start time
      io.emit("new-poll", currentPoll)
      io.emit("participants-updated", Array.from(participants.values()))

      // Clear any existing timer
      if (currentTimerInterval) {
        clearInterval(currentTimerInterval)
        currentTimerInterval = null
      }

      // Start timer with periodic updates
      currentTimerInterval = setInterval(() => {
        if (currentPoll && currentPoll.id === pollId && currentPoll.active) {
          const elapsed = Math.floor((Date.now() - startTime) / 1000)
          const remaining = Math.max(0, currentPoll.timeLimit - elapsed)
          
          // Send timer update to all clients
          io.emit("timer-update", { remaining, elapsed, total: currentPoll.timeLimit })
          
          if (remaining <= 0) {
            currentPoll.active = false
            const finalResults = {
              results: Object.fromEntries(pollResults),
              totalVotes: Array.from(pollResults.values()).reduce((a, b) => a + b, 0),
            }

            // Save poll to database
            pollHistoryService.savePoll({
              ...currentPoll,
              results: finalResults.results,
              totalVotes: finalResults.totalVotes,
              endedAt: new Date(),
            }).catch(error => {
              console.error('Failed to save poll to database:', error)
            })

            io.emit("poll-ended", finalResults)
            console.log(`Poll ended: ${pollData.question}`)
            clearInterval(currentTimerInterval)
            currentTimerInterval = null
          }
        } else {
          clearInterval(currentTimerInterval)
          currentTimerInterval = null
        }
      }, 1000) // Update every second
    }
  })

  // Student submits answer
  socket.on("submit-answer", (answer) => {
    const participant = participants.get(socket.id)
    if (participant && participant.role === "student" && currentPoll && currentPoll.active && !participant.answered) {
      participant.answered = true

      // Update poll results
      if (pollResults.has(answer)) {
        pollResults.set(answer, pollResults.get(answer) + 1)
      }

      console.log(`Answer submitted: ${participant.name} -> ${answer}`)

      // Check if all students have answered
      const students = Array.from(participants.values()).filter((p) => p.role === "student")
      const answeredStudents = students.filter((p) => p.answered)

      // Broadcast updated participants list
      io.emit("participants-updated", Array.from(participants.values()))

      if (answeredStudents.length === students.length && students.length > 0) {
        // All students answered, end poll early
        currentPoll.active = false
        
        // Clear the timer
        if (currentTimerInterval) {
          clearInterval(currentTimerInterval)
          currentTimerInterval = null
        }
        
        const finalResults = {
          results: Object.fromEntries(pollResults),
          totalVotes: Array.from(pollResults.values()).reduce((a, b) => a + b, 0),
        }

        // Save poll to database
        try {
          pollHistoryService.savePoll({
            ...currentPoll,
            results: finalResults.results,
            totalVotes: finalResults.totalVotes,
            endedAt: new Date(),
          })
        } catch (error) {
          console.error('Failed to save poll to database:', error)
        }

        io.emit("poll-ended", finalResults)
        console.log(`Poll ended early - all students answered: ${currentPoll.question}`)
      } else {
        // Send updated results to teacher and students who have answered
        const liveResults = {
          results: Object.fromEntries(pollResults),
          totalVotes: Array.from(pollResults.values()).reduce((a, b) => a + b, 0),
        }
        io.emit("live-results", liveResults)
      }
    }
  })

  // Teacher kicks out student
  socket.on("kick-student", (studentSocketId) => {
    const teacher = participants.get(socket.id)
    if (teacher && teacher.role === "teacher") {
      const studentToKick = participants.get(studentSocketId)
      if (studentToKick) {
        console.log(`Student kicked out: ${studentToKick.name}`)
        
        // Send current poll state and participants to the kicked student
        const kickData = {
          currentPoll: currentPoll,
          participants: Array.from(participants.values()),
          pollResults: Object.fromEntries(pollResults)
        }
        
        io.to(studentSocketId).emit("kicked-out", kickData)

        setTimeout(() => {
          participants.delete(studentSocketId)
          io.emit("participants-updated", Array.from(participants.values()))
        }, 1000)
      }
    }
  })

  // Get poll history
  socket.on("get-poll-history", () => {
    const participant = participants.get(socket.id)
    if (participant && participant.role === "teacher") {
      pollHistoryService.getPollHistory()
        .then(pollHistory => {
          socket.emit("poll-history", pollHistory)
        })
        .catch(error => {
          console.error('Failed to fetch poll history:', error)
          socket.emit("poll-history", [])
        })
    }
  })

  // Chat message
  socket.on("chat-message", (message) => {
    const participant = participants.get(socket.id)
    if (participant) {
      const chatMessage = {
        name: participant.name,
        role: participant.role,
        message,
        timestamp: new Date(),
      }

      console.log(`Chat message: ${participant.name} -> ${message}`)
      io.emit("chat-message", chatMessage)
    }
  })

  socket.on("reconnect-user", (userData) => {
    const { name, role } = userData
    
    // Check if user already exists (avoid duplicate entries)
    const existingParticipant = Array.from(participants.values()).find(p => p.name === name && p.role === role)
    
    if (existingParticipant) {
      // Update socket ID for existing participant
      participants.delete(existingParticipant.socketId)
      participants.set(socket.id, { ...existingParticipant, socketId: socket.id })
      console.log(`User reconnected: ${name} (${role}) - updated socket ID`)
    } else {
      // New participant
      participants.set(socket.id, { name, role, answered: false, socketId: socket.id })
      console.log(`User reconnected: ${name} (${role}) - new participant`)
    }

    // Send current state
    socket.emit("current-state", {
      currentPoll,
      participants: Array.from(participants.values()),
      pollResults: Object.fromEntries(pollResults),
    })

    io.emit("participants-updated", Array.from(participants.values()))
  })

  // Handle disconnect
  socket.on("disconnect", () => {
    const participant = participants.get(socket.id)
    if (participant) {
      console.log(`User disconnected: ${participant.name} (${participant.role})`)
    }

    participants.delete(socket.id)
    io.emit("participants-updated", Array.from(participants.values()))
  })
})

// API Routes
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date() })
})

const PORT = process.env.PORT || 5000
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
