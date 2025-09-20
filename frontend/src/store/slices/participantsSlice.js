import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  participants: [],
  students: [],
  teachers: [],
}

const participantsSlice = createSlice({
  name: 'participants',
  initialState,
  reducers: {
    setParticipants: (state, action) => {
      state.participants = action.payload
      state.students = action.payload.filter(p => p.role === 'student')
      state.teachers = action.payload.filter(p => p.role === 'teacher')
    },
    addParticipant: (state, action) => {
      const participant = action.payload
      const existingIndex = state.participants.findIndex(p => p.socketId === participant.socketId)
      
      if (existingIndex >= 0) {
        state.participants[existingIndex] = participant
      } else {
        state.participants.push(participant)
      }
      
      // Update filtered arrays
      state.students = state.participants.filter(p => p.role === 'student')
      state.teachers = state.participants.filter(p => p.role === 'teacher')
    },
    removeParticipant: (state, action) => {
      const socketId = action.payload
      state.participants = state.participants.filter(p => p.socketId !== socketId)
      state.students = state.participants.filter(p => p.role === 'student')
      state.teachers = state.participants.filter(p => p.role === 'teacher')
    },
    updateParticipant: (state, action) => {
      const { socketId, updates } = action.payload
      const participant = state.participants.find(p => p.socketId === socketId)
      if (participant) {
        Object.assign(participant, updates)
      }
      
      // Update filtered arrays
      state.students = state.participants.filter(p => p.role === 'student')
      state.teachers = state.participants.filter(p => p.role === 'teacher')
    },
    clearParticipants: (state) => {
      state.participants = []
      state.students = []
      state.teachers = []
    },
  },
})

export const {
  setParticipants,
  addParticipant,
  removeParticipant,
  updateParticipant,
  clearParticipants,
} = participantsSlice.actions
export default participantsSlice.reducer
