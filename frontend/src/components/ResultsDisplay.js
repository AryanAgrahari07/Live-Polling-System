"use client"
import PollOption from "./PollOption"

const ResultsDisplay = ({ poll, results, totalVotes, showTitle = true }) => {
  if (!poll || !results) return null

  // Sort options by vote count for better display
  const sortedOptions = poll.options
    .map((option) => ({
      ...option,
      voteCount: results[option.text] || 0,
      percentage: totalVotes > 0 ? Math.round(((results[option.text] || 0) / totalVotes) * 100) : 0,
    }))
    .sort((a, b) => b.voteCount - a.voteCount)

  const winningOption = sortedOptions[0]
  const hasVotes = totalVotes > 0

  return (
    <div className="card" style={{ marginBottom: "20px" }}>
      {showTitle && (
        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "var(--dark-gray)" }}>
            Poll Results
          </h3>
          <p style={{ fontSize: "16px", color: "var(--dark-gray)", marginBottom: "16px" }}>{poll.question}</p>
        </div>
      )}

      {!hasVotes ? (
        <div style={{ textAlign: "center", padding: "40px", color: "var(--medium-gray)" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📊</div>
          <p>No votes yet</p>
        </div>
      ) : (
        <div>
          {/* Summary stats */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
              padding: "16px",
              background: "var(--light-gray)",
              borderRadius: "8px",
            }}
          >
            <div>
              <span style={{ fontSize: "14px", color: "var(--medium-gray)" }}>Total Votes</span>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "var(--primary-purple)" }}>{totalVotes}</div>
            </div>
            {winningOption.voteCount > 0 && (
              <div style={{ textAlign: "right" }}>
                <span style={{ fontSize: "14px", color: "var(--medium-gray)" }}>Leading Choice</span>
                <div style={{ fontSize: "16px", fontWeight: "600", color: "var(--success)" }}>
                  {winningOption.text} ({winningOption.percentage}%)
                </div>
              </div>
            )}
          </div>

          {/* Results options */}
          <div>
            {sortedOptions.map((option, index) => (
              <PollOption
                key={index}
                option={option.text}
                showResults={true}
                percentage={option.percentage}
                voteCount={option.voteCount}
                totalVotes={totalVotes}
              />
            ))}
          </div>
        </div>
      )}

      {poll.createdAt && (
        <div
          style={{
            fontSize: "12px",
            color: "var(--medium-gray)",
            marginTop: "16px",
            textAlign: "center",
            borderTop: "1px solid var(--light-gray)",
            paddingTop: "12px",
          }}
        >
          Created: {new Date(poll.createdAt).toLocaleString()}
        </div>
      )}

      <style jsx>{`
        @keyframes shine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  )
}

export default ResultsDisplay
