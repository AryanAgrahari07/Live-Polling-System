"use client"

const Header = ({ title, user, onLogout }) => {
  return (
    <header className="header">
      <div className="logo">Intervue Poll</div>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {user && (
          <span style={{ color: "var(--medium-gray)", fontSize: "14px" }}>
            Welcome, {user.name} ({user.role})
          </span>
        )}
        {onLogout && (
          <button className="btn btn-secondary" onClick={onLogout}>
            Logout
          </button>
        )}
      </div>
    </header>
  )
}

export default Header
