# Live Polling System Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- Supabase account

## 1. Supabase Setup

### Create a new Supabase project:
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings > API to get your URL and keys

### Database Setup:
1. Go to SQL Editor in Supabase dashboard
2. Run the SQL from `database/schema.sql` to create the poll_history table

## 2. Environment Variables

### Frontend (.env):
```
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_SUPABASE_URL=your-supabase-url
REACT_APP_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Backend (.env):
```
PORT=5000
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_KEY=your-supabase-service-key
```

**Note**: If you don't have Supabase configured yet, the application will work without database persistence. Poll history will not be saved, but all other features will work normally.

## 3. Installation

### Frontend:
```bash
cd frontend
npm install
npm start
```

### Backend:
```bash
cd backend
npm install
npm start
```

## 4. Features Implemented

### ✅ Redux State Management
- Global state management with Redux Toolkit
- Separate slices for auth, poll, chat, and participants
- Type-safe state management

### ✅ Enhanced Chat System
- Real-time chat between teachers and students
- Message persistence in Redux store
- Unread message count indicator
- Chat toggle functionality

### ✅ Persistent Poll History
- Supabase PostgreSQL database integration
- Poll history stored permanently
- Teachers can view all past polls
- Results and statistics preserved

### ✅ Improved UI/UX
- Redux-powered state management
- Better component organization
- Consistent state updates
- Enhanced user experience

## 5. Database Schema

The `poll_history` table stores:
- `id`: Primary key
- `question`: Poll question text
- `options`: JSON array of poll options
- `results`: JSON object of vote counts
- `time_limit`: Poll duration in seconds
- `total_votes`: Total number of votes
- `created_at`: Poll creation timestamp
- `ended_at`: Poll end timestamp

## 6. Redux Store Structure

```javascript
{
  auth: {
    user: null,
    isAuthenticated: false,
    isLoading: false
  },
  poll: {
    currentPoll: null,
    pollResults: {},
    pollHistory: [],
    isCreatingPoll: false,
    // ... form state
  },
  chat: {
    messages: [],
    isOpen: false,
    unreadCount: 0
  },
  participants: {
    participants: [],
    students: [],
    teachers: []
  }
}
```

## 7. Deployment

### Frontend (Vercel/Netlify):
1. Build the project: `npm run build`
2. Deploy the build folder
3. Set environment variables in deployment platform

### Backend (Railway/Heroku):
1. Deploy the backend folder
2. Set environment variables
3. Ensure Supabase connection is working

## 8. Testing

Test the following features:
1. Teacher creates polls
2. Students answer polls
3. Real-time timer functionality
4. Chat system
5. Poll history viewing
6. Student removal functionality
