import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { Provider } from "react-redux"
import { SocketProvider } from "./context/SocketContext"
import { store } from "./store"
import Welcome from "./components/Welcome"
import StudentDashboard from "./components/StudentDashboard"
import TeacherDashboard from "./components/TeacherDashboard"
import KickedOut from "./components/KickedOut"
import ConnectionStatus from "./components/ConnectionStatus"
import "./index.css"

function App() {
  return (
    <Provider store={store}>
      <SocketProvider>
        <Router>
          <div className="App">
            <ConnectionStatus />
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/teacher" element={<TeacherDashboard />} />
              <Route path="/kicked-out" element={<KickedOut />} />
            </Routes>
          </div>
        </Router>
      </SocketProvider>
    </Provider>
  )
}

export default App
