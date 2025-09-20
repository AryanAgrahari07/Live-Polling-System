import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import pollReducer from './slices/pollSlice'
import chatReducer from './slices/chatSlice'
import participantsReducer from './slices/participantsSlice'
import kickedOutReducer from './slices/kickedOutSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    poll: pollReducer,
    chat: chatReducer,
    participants: participantsReducer,
    kickedOut: kickedOutReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['poll/setCurrentPoll', 'chat/addMessage'],
        ignoredPaths: ['poll.currentPoll.createdAt', 'chat.messages', 'kickedOut.currentPoll'],
      },
    }),
})

// Type definitions for TypeScript (if using .ts files)
// export type RootState = ReturnType<typeof store.getState>
// export type AppDispatch = typeof store.dispatch
