import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        'https://edvia-bis8.onrender.com/api/auth/forgot-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Request failed')
      }

      setMessage(data.message)
      setEmail('')

    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="edvia-forgot-page">
      <section className="edvia-forgot-card">

        <div className="edvia-forgot-icon">
          <span>↻</span>
        </div>

        <span className="edvia-forgot-eyebrow">
          ACCOUNT RECOVERY
        </span>

        <h1>Forgot Password?</h1>

        <p className="edvia-forgot-description">
          No worries! Enter your registered email address
          and we'll help you reset your password.
        </p>

        {message && (
          <div className="edvia-forgot-success">
            {message}
          </div>
        )}

        {error && (
          <div className="edvia-forgot-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="edvia-forgot-form">

          <div className="edvia-forgot-field">
            <label htmlFor="forgot-email">
              Email Address
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="edvia-forgot-button"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
            {!loading && <span>→</span>}
          </button>

        </form>

        <div className="edvia-forgot-back">
          <Link to="/login">
            <span>←</span> Back to Login
          </Link>
        </div>

        <p className="edvia-forgot-note">
          Your learning journey is worth protecting.
        </p>

      </section>
    </main>
  )
}

export default ForgotPassword