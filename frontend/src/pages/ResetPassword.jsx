import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import '../App.css'

function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/auth/reset-password/${encodeURIComponent(token)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ password })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Password reset failed')
      }

      setMessage(data.message || 'Password reset successful!')
      setPassword('')
      setConfirmPassword('')

      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 2000)

    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="edvia-reset-page">
      <section className="edvia-reset-card">

        <div className="edvia-reset-icon">
          <span>✦</span>
        </div>

        <span className="edvia-reset-eyebrow">
          ACCOUNT SECURITY
        </span>

        <h1>Reset Password</h1>

        <p className="edvia-reset-description">
          Create a new password for your account.
          Choose a strong password to keep your account secure.
        </p>

        {message && (
          <div className="edvia-reset-success">
            {message}
            <p>Redirecting you to Login...</p>
          </div>
        )}

        {error && (
          <div className="edvia-reset-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="edvia-reset-form">

          <div className="edvia-reset-field">
            <label htmlFor="new-password">New Password</label>

            <input
              id="new-password"
              type="password"
              placeholder="Enter your new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="edvia-reset-field">
            <label htmlFor="confirm-password">
              Confirm New Password
            </label>

            <input
              id="confirm-password"
              type="password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <p className="edvia-reset-hint">
            Password must contain at least 8 characters.
          </p>

          <button
            type="submit"
            disabled={loading || !!message}
            className="edvia-reset-button"
          >
            {loading ? 'Updating Password...' : 'Update Password'}
            {!loading && <span>→</span>}
          </button>

        </form>

        <div className="edvia-reset-back">
          <Link to="/login">
            <span>←</span> Back to Login
          </Link>
        </div>

        <p className="edvia-reset-note">
          Your learning journey is worth protecting.
        </p>

      </section>
    </main>
  )
}

export default ResetPassword