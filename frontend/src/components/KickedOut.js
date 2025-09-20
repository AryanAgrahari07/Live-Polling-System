"use client"
import { useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "../store/hooks"
import { clearKickedOutData } from "../store/slices/kickedOutSlice"

const KickedOut = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { currentPoll, participants, pollResults } = useAppSelector((state) => state.kickedOut)

  console.log('🚫 KickedOut component data:', { currentPoll, participants, pollResults })

  const handleTryAgain = () => {
    // Clear user data and kicked out data
    localStorage.removeItem("pollUser")
    dispatch(clearKickedOutData())
    navigate("/")
  }

  return (
    <div
      className="container"
      style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      <div className="card kicked-out" style={{ maxWidth: "500px", width: "100%" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "700", color: "var(--primary-purple)", marginBottom: "16px" }}>
            Intervue Poll
          </h1>
          <h2 style={{ fontSize: "24px", fontWeight: "600", color: "var(--error)", marginBottom: "16px" }}>
            You've been Kicked out!
          </h2>
          <p style={{ color: "var(--medium-gray)", fontSize: "16px", marginBottom: "32px" }}>
            Looks like the teacher had removed you from the poll system. Please try again sometime.
          </p>
        </div>

        {currentPoll ? (
          <div className="card" style={{ background: "var(--light-gray)", marginBottom: "24px", textAlign: "left" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <span style={{ fontWeight: "600", color: "var(--dark-gray)" }}>Question 1</span>
              <div className="timer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                {currentPoll.timeLimit ? `${Math.floor(currentPoll.timeLimit / 60)}:${(currentPoll.timeLimit % 60).toString().padStart(2, '0')}` : '00:00'}
              </div>
            </div>
            <p style={{ fontSize: "16px", fontWeight: "500", marginBottom: "16px" }}>
              {currentPoll.question}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {currentPoll.options && currentPoll.options.map((option, index) => {
                const voteCount = pollResults[option.text] || 0
                const totalVotes = Object.values(pollResults).reduce((a, b) => a + b, 0)
                const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0
                
                return (
                  <div 
                    key={index}
                    style={{ 
                      padding: "8px 12px", 
                      background: "white", 
                      borderRadius: "6px", 
                      fontSize: "14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}
                  >
                    <span>{option.text}</span>
                    {totalVotes > 0 && (
                      <span style={{ fontSize: "12px", color: "var(--medium-gray)" }}>
                        {percentage}% ({voteCount} vote{voteCount !== 1 ? 's' : ''})
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="card" style={{ background: "var(--light-gray)", marginBottom: "24px", textAlign: "center", padding: "20px" }}>
            <p style={{ color: "var(--medium-gray)" }}>No poll was active when you were kicked out.</p>
            <p style={{ color: "var(--medium-gray)", fontSize: "14px", marginTop: "8px" }}>
              You were removed from the poll system before any questions were asked.
            </p>
          </div>
        )}

        <div style={{ display: "flex", gap: "16px", marginBottom: "24px" }}>
          <div className="card" style={{ flex: 1, padding: "16px", textAlign: "center" }}>
            <h4 style={{ fontSize: "14px", color: "var(--medium-gray)", marginBottom: "8px" }}>Chat</h4>
            <div style={{ fontSize: "20px" }}>💬</div>
          </div>
          <div className="card" style={{ flex: 1, padding: "16px", textAlign: "center" }}>
            <h4 style={{ fontSize: "14px", color: "var(--medium-gray)", marginBottom: "8px" }}>Participants</h4>
            <div style={{ fontSize: "14px", color: "var(--dark-gray)" }}>
              {participants && participants.length > 0 ? (
                participants.map((participant, index) => (
                  <div key={index} style={{ marginBottom: "4px" }}>
                    {participant.name} ({participant.role})
                  </div>
                ))
              ) : (
                <div style={{ color: "var(--medium-gray)" }}>No participants</div>
              )}
            </div>
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleTryAgain} style={{ width: "100%" }}>
          Try Again
        </button>
      </div>
    </div>
  )
}

export default KickedOut
