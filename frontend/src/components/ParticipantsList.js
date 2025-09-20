"use client"

const ParticipantsList = ({ participants, currentUser, onKickOut }) => {
  const students = participants.filter((p) => p.role === "student")
  const teachers = participants.filter((p) => p.role === "teacher")

  return (
    <div className="card">
      <h3 style={{ marginBottom: "16px", color: "var(--dark-gray)" }}>Participants</h3>
      <div className="participants-list">
        {teachers.length > 0 && (
          <div style={{ marginBottom: "16px" }}>
            <h4 style={{ fontSize: "14px", color: "var(--medium-gray)", marginBottom: "8px" }}>Teachers</h4>
            {teachers.map((participant, index) => (
              <div key={index} className="participant-item">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "var(--success)",
                    }}
                  />
                  <span>{participant.name}</span>
                  {participant.name === currentUser?.name && (
                    <span style={{ fontSize: "12px", color: "var(--medium-gray)" }}>(You)</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {students.length > 0 && (
          <div>
            <h4 style={{ fontSize: "14px", color: "var(--medium-gray)", marginBottom: "8px" }}>Students</h4>
            {students.map((participant, index) => (
              <div key={index} className="participant-item">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: participant.answered ? "var(--success)" : "var(--warning)",
                    }}
                  />
                  <span>{participant.name}</span>
                  {participant.name === currentUser?.name && (
                    <span style={{ fontSize: "12px", color: "var(--medium-gray)" }}>(You)</span>
                  )}
                </div>
                {currentUser?.role === "teacher" && participant.name !== currentUser.name && onKickOut && (
                  <button
                    className="btn btn-danger"
                    style={{ padding: "4px 8px", fontSize: "12px" }}
                    onClick={() => onKickOut(participant.socketId)}
                  >
                    Kick out
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {students.length === 0 && teachers.length <= 1 && (
          <div style={{ textAlign: "center", color: "var(--medium-gray)", padding: "20px" }}>No participants yet</div>
        )}
      </div>
    </div>
  )
}

export default ParticipantsList
