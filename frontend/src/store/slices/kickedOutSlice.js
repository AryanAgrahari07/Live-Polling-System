import { createSlice } from '@reduxjs/toolkit'

const kickedOutSlice = createSlice({
  name: 'kickedOut',
  initialState: {
    currentPoll: null,
    participants: [],
    pollResults: {},
    isKickedOut: false
  },
  reducers: {
    setKickedOutData: (state, action) => {
      state.currentPoll = action.payload.currentPoll
      state.participants = action.payload.participants
      state.pollResults = action.payload.pollResults
      state.isKickedOut = true
    },
    clearKickedOutData: (state) => {
      state.currentPoll = null
      state.participants = []
      state.pollResults = {}
      state.isKickedOut = false
    }
  }
})

export const { setKickedOutData, clearKickedOutData } = kickedOutSlice.actions
export default kickedOutSlice.reducer
