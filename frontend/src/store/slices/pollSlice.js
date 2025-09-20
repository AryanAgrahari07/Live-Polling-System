import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  currentPoll: null,
  pollResults: {},
  pollHistory: [],
  isCreatingPoll: false,
  timeLimit: 60,
  question: '',
  options: [
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ],
}

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    setCurrentPoll: (state, action) => {
      state.currentPoll = action.payload
    },
    setPollResults: (state, action) => {
      state.pollResults = action.payload
    },
    setPollHistory: (state, action) => {
      state.pollHistory = action.payload
    },
    addToHistory: (state, action) => {
      state.pollHistory.unshift(action.payload)
    },
    setCreatingPoll: (state, action) => {
      state.isCreatingPoll = action.payload
    },
    setTimeLimit: (state, action) => {
      state.timeLimit = action.payload
    },
    setQuestion: (state, action) => {
      state.question = action.payload
    },
    setOptions: (state, action) => {
      state.options = action.payload
    },
    updateOption: (state, action) => {
      const { index, field, value } = action.payload
      state.options[index][field] = value
    },
    addOption: (state) => {
      if (state.options.length < 6) {
        state.options.push({ text: '', isCorrect: false })
      }
    },
    removeOption: (state, action) => {
      if (state.options.length > 2) {
        state.options.splice(action.payload, 1)
      }
    },
    resetPollForm: (state) => {
      state.question = ''
      state.options = [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ]
      state.timeLimit = 60
    },
    clearPoll: (state) => {
      state.currentPoll = null
      state.pollResults = {}
    },
  },
})

export const {
  setCurrentPoll,
  setPollResults,
  setPollHistory,
  addToHistory,
  setCreatingPoll,
  setTimeLimit,
  setQuestion,
  setOptions,
  updateOption,
  addOption,
  removeOption,
  resetPollForm,
  clearPoll,
} = pollSlice.actions
export default pollSlice.reducer
