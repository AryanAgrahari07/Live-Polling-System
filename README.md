# Live Polling System

A comprehensive real-time polling and interactive classroom management system built with React, Node.js, and Socket.io. This application enables teachers to create live polls, manage students, and facilitate real-time communication in educational environments.

## 🚀 Features

### Core Functionality
- **Real-time Polling**: Create and manage live polls with instant results
- **Dual Role System**: Separate interfaces for teachers and students
- **Live Timer**: Configurable countdown timer (30s, 60s, 90s, 2min)
- **Instant Results**: Real-time vote counting and percentage display
- **Auto-poll Ending**: Polls end automatically when time expires or all students answer

### Teacher Features
- **Poll Creation**: Create polls with custom questions and multiple options
- **Live Dashboard**: Monitor real-time participation and results
- **Student Management**: View connected students and remove disruptive participants
- **Poll History**: Access complete history of all conducted polls
- **Chat System**: Real-time communication with students
- **Results Analytics**: View detailed voting statistics and percentages

### Student Features
- **Quick Poll Access**: Join polls instantly with just a name
- **Answer Submission**: Submit answers with a single click
- **Live Updates**: See real-time poll status and timer
- **Results Viewing**: View poll results after submission or timeout
- **Chat Participation**: Engage in real-time classroom discussions

### Technical Features
- **Real-time Communication**: Socket.io for instant updates
- **State Management**: Redux Toolkit for predictable state management
- **Database Persistence**: Supabase PostgreSQL for poll history storage
- **Responsive Design**: Mobile-first design that works on all devices
- **Connection Management**: Automatic reconnection and state synchronization
- **Error Handling**: Graceful error handling and user feedback

## 🏗️ System Architecture

### Frontend Architecture
```
frontend/
├── src/
│   ├── components/           # React components
│   │   ├── TeacherDashboard.js
│   │   ├── StudentDashboard.js
│   │   ├── PollOption.js
│   │   ├── Timer.js
│   │   ├── Chat.js
│   │   ├── ParticipantsList.js
│   │   └── ...
│   ├── context/
│   │   └── SocketContext.js  # Socket.io context provider
│   ├── hooks/
│   │   └── useAuth.js        # Authentication hook
│   ├── store/                # Redux store
│   │   ├── index.js
│   │   ├── hooks.js
│   │   └── slices/
│   │       ├── authSlice.js
│   │       ├── pollSlice.js
│   │       ├── chatSlice.js
│   │       └── participantsSlice.js
│   ├── lib/
│   │   └── supabase.js       # Database client
│   └── App.js
```

### Backend Architecture
```
backend/
├── server.js                 # Main Express server
├── lib/
│   └── supabase.js          # Database service layer
└── package.json
```

### Real-time Communication Flow
```
Teacher → Create Poll → Socket.io → All Students
Student → Submit Answer → Socket.io → Teacher + Other Students
Timer → Auto End Poll → Socket.io → All Participants
Chat → Message → Socket.io → All Participants
```

## 🛠️ Tech Stack

### Frontend
- **React 18**: Modern React with hooks and functional components
- **Redux Toolkit**: State management with RTK Query
- **Socket.io Client**: Real-time communication
- **React Router DOM**: Client-side routing
- **CSS3**: Custom properties and modern styling
- **Supabase Client**: Database operations

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **Socket.io**: Real-time bidirectional communication
- **CORS**: Cross-origin resource sharing
- **Supabase**: PostgreSQL database with real-time features
- **dotenv**: Environment variable management

### Database
- **PostgreSQL**: Primary database (via Supabase)
- **Real-time subscriptions**: Live data updates
- **Row Level Security**: Data access control

## 📋 Prerequisites

- **Node.js**: Version 16.0.0 or higher
- **npm**: Package manager (comes with Node.js)
- **Supabase Account**: For database functionality (optional but recommended)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd live-polling-system
```

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
The backend will run on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
The frontend will run on `http://localhost:3000`

### 4. Access the Application
Open your browser and navigate to `http://localhost:3000`

## ⚙️ Environment Configuration

### Frontend Environment Variables
Create a `.env` file in the `frontend` directory:
```env
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_SUPABASE_URL=your-supabase-url
REACT_APP_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Backend Environment Variables
Create a `.env` file in the `backend` directory:
```env
PORT=5000
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_KEY=your-supabase-service-key
```

## 🗄️ Database Setup

### Supabase Configuration
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your URL and keys
3. Run the following SQL in the SQL Editor:

```sql
CREATE TABLE poll_history (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  results JSONB NOT NULL,
  time_limit INTEGER NOT NULL,
  total_votes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE poll_history ENABLE ROW LEVEL SECURITY;

-- Create policy for public access (adjust as needed)
CREATE POLICY "Enable read access for all users" ON poll_history
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON poll_history
  FOR INSERT WITH CHECK (true);
```

## 📱 Usage Guide

### Teacher Workflow
1. **Login**: Select "I'm a Teacher" and enter your name
2. **Create Poll**: Click "Ask a new question" to create a poll
3. **Configure**: Set question, options, and time limit
4. **Launch**: Click "Create Poll" to start the poll
5. **Monitor**: Watch live results and student participation
6. **Manage**: Remove disruptive students if necessary
7. **Review**: Access poll history for analytics

### Student Workflow
1. **Join**: Select "I'm a Student" and enter your name
2. **Wait**: Wait for teacher to create a poll
3. **Answer**: Select your answer and click "Submit"
4. **View Results**: See poll results after submission
5. **Chat**: Participate in classroom discussions

## 🔌 API Reference

### Socket.io Events

#### Client to Server
- `join`: Join as teacher or student
- `create-poll`: Create a new poll (teacher only)
- `submit-answer`: Submit poll answer (student only)
- `kick-student`: Remove student from session (teacher only)
- `chat-message`: Send chat message
- `get-poll-history`: Request poll history (teacher only)
- `reconnect-user`: Reconnect after disconnection

#### Server to Client
- `current-state`: Send current poll and participant state
- `new-poll`: Broadcast new poll to all participants
- `participants-updated`: Update participant list
- `live-results`: Send real-time poll results
- `poll-ended`: Notify when poll ends
- `timer-update`: Send timer countdown updates
- `chat-message`: Broadcast chat messages
- `poll-history`: Send poll history data
- `kicked-out`: Notify student they've been removed

### REST API Endpoints
- `GET /health`: Health check endpoint

## 🎨 UI Components

### Core Components
- **TeacherDashboard**: Main teacher interface with poll creation and management
- **StudentDashboard**: Student interface for answering polls
- **PollOption**: Reusable poll option component with voting functionality
- **Timer**: Countdown timer with visual indicators
- **Chat**: Real-time messaging system
- **ParticipantsList**: Live participant management
- **PollHistory**: Historical poll data viewer

### State Management
- **authSlice**: User authentication and role management
- **pollSlice**: Poll creation, results, and history
- **chatSlice**: Chat messages and UI state
- **participantsSlice**: Live participant tracking

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build the project:
   ```bash
   cd frontend
   npm run build
   ```
2. Deploy the `build` folder
3. Set environment variables in your deployment platform
4. Configure redirects for client-side routing

### Backend Deployment (Railway/Heroku)
1. Deploy the backend directory
2. Set environment variables:
   - `PORT`: Your platform's assigned port
   - `FRONTEND_URL`: Your deployed frontend URL
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_SERVICE_KEY`: Your Supabase service key

### Environment Variables for Production
```env
# Frontend
REACT_APP_BACKEND_URL=https://your-backend-url.com
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key

# Backend
PORT=5000
FRONTEND_URL=https://your-frontend-url.com
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-key
```

## 🧪 Testing

### Manual Testing Checklist
- [ ] Teacher can create polls with multiple options
- [ ] Students can join and answer polls
- [ ] Timer functionality works correctly
- [ ] Real-time results update properly
- [ ] Chat system functions correctly
- [ ] Student removal works
- [ ] Poll history is saved and retrievable
- [ ] Reconnection after network issues
- [ ] Mobile responsiveness

### Automated Testing
```bash
# Frontend tests
cd frontend
npm test

# Backend tests (if implemented)
cd backend
npm test
```

## 🔧 Development

### Project Structure
```
live-polling-system/
├── frontend/                 # React frontend application
│   ├── public/              # Static assets
│   ├── src/                 # Source code
│   │   ├── components/      # React components
│   │   ├── context/         # React contexts
│   │   ├── hooks/           # Custom hooks
│   │   ├── store/           # Redux store
│   │   ├── lib/             # Utility libraries
│   │   └── App.js           # Main app component
│   └── package.json
├── backend/                 # Node.js backend application
│   ├── lib/                 # Utility libraries
│   ├── server.js            # Main server file
│   └── package.json
├── public/                  # Shared static assets
├── README.md               # This file
└── SETUP.md                # Setup instructions
```

### Development Scripts
```bash
# Frontend
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App

# Backend
npm start          # Start production server
npm run dev        # Start development server with nodemon
```

## 🐛 Troubleshooting

### Common Issues

#### Connection Issues
- **Problem**: Frontend can't connect to backend
- **Solution**: Check that backend is running on port 5000 and CORS is configured

#### Database Issues
- **Problem**: Poll history not saving
- **Solution**: Verify Supabase credentials and database permissions

#### Socket.io Issues
- **Problem**: Real-time features not working
- **Solution**: Check network connectivity and firewall settings

#### Build Issues
- **Problem**: Frontend build fails
- **Solution**: Clear node_modules and reinstall dependencies

### Debug Mode
Enable debug logging by setting environment variables:
```env
DEBUG=socket.io:*
NODE_ENV=development
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React](https://reactjs.org/) for the frontend framework
- [Socket.io](https://socket.io/) for real-time communication
- [Supabase](https://supabase.com/) for database services
- [Redux Toolkit](https://redux-toolkit.js.org/) for state management

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the setup documentation

---

**Live Polling System** - Making classroom interaction more engaging and interactive! 🎓✨