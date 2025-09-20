"use client"

const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px" }}>
      <div
        style={{
          width: "40px",
          height: "40px",
          border: "4px solid var(--light-gray)",
          borderTop: "4px solid var(--primary-purple)",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          marginBottom: "16px",
        }}
      />
      <p style={{ color: "var(--medium-gray)" }}>{message}</p>
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default LoadingSpinner
