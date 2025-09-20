"use client"

const PollOption = ({ option, selected, onClick, showResults, percentage, voteCount, totalVotes }) => {
  if (showResults) {
    return (
      <div className="poll-option" style={{ cursor: "default", marginBottom: "16px" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <span style={{ fontWeight: "600", fontSize: "16px" }}>{option}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ color: "var(--primary-purple)", fontWeight: "700", fontSize: "18px" }}>{percentage}%</span>
              <span style={{ fontSize: "12px", color: "var(--medium-gray)" }}>
                ({voteCount} {voteCount === 1 ? "vote" : "votes"})
              </span>
            </div>
          </div>

          {/* Enhanced progress bar with animation */}
          <div className="progress-bar" style={{ height: "12px", borderRadius: "6px", position: "relative" }}>
            <div
              className="progress-fill"
              style={{
                width: `${percentage}%`,
                borderRadius: "6px",
                background: `linear-gradient(90deg, var(--primary-purple) 0%, var(--secondary-purple) 100%)`,
                transition: "width 0.8s ease-out",
                position: "relative",
              }}
            >
              {/* Shine effect for high percentages */}
              {percentage > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)",
                    borderRadius: "6px",
                    animation: percentage > 50 ? "shine 2s ease-in-out infinite" : "none",
                  }}
                />
              )}
            </div>
          </div>

          {/* Winner indicator for highest percentage */}
          {percentage > 0 &&
            percentage === Math.max(...(totalVotes > 0 ? Object.values({ [option]: voteCount }) : [0])) &&
            totalVotes > 0 && (
              <div
                style={{
                  fontSize: "12px",
                  color: "var(--success)",
                  marginTop: "4px",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                🏆 Leading choice
              </div>
            )}
        </div>
      </div>
    )
  }

  return (
    <div
      className={`poll-option ${selected ? "selected" : ""}`}
      onClick={onClick}
      style={{
        marginBottom: "12px",
        transition: "all 0.2s ease",
        transform: selected ? "translateX(4px)" : "translateX(0)",
      }}
    >
      <div
        style={{
          width: "20px",
          height: "20px",
          borderRadius: "50%",
          border: `2px solid ${selected ? "var(--primary-purple)" : "var(--medium-gray)"}`,
          background: selected ? "var(--primary-purple)" : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.2s ease",
        }}
      >
        {selected && (
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "white",
            }}
          />
        )}
      </div>
      <span style={{ fontWeight: "500", fontSize: "16px" }}>{option}</span>
    </div>
  )
}

export default PollOption
