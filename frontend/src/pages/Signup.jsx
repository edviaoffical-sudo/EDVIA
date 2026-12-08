
import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('student')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (password !== confirmPassword) {
      setMessage('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'https://edvia-bis8.onrender.com/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            password,
            role
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed')
      }

      setMessage('Account created successfully! Please log in.')

      setName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setRole('student')

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="edvia-signup">

      <section className="edvia-signup-panel">
        <div className="edvia-signup-form-area">

          <Link to="/" className="edvia-signup-brand">
            EDVIA<span>.</span>
          </Link>

          <div className="edvia-signup-heading">
            <span className="edvia-signup-eyebrow">
              START YOUR JOURNEY
            </span>

            <h1>
              Create your <span>future today.</span>
            </h1>

            <p>
              Join EDVIA and discover new skills, explore courses,
              and take the next step towards your goals.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="edvia-signup-form">

            <div className="edvia-signup-field">
              <label htmlFor="signup-name">Full Name</label>

              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>

            <div className="edvia-signup-field">
              <label htmlFor="signup-email">Email Address</label>

              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="edvia-signup-field">
              <label htmlFor="signup-password">Password</label>

              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                minLength="8"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="edvia-signup-field">
              <label htmlFor="signup-confirm-password">
                Confirm Password
              </label>

              <input
                id="signup-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="edvia-signup-field">
              <label htmlFor="signup-role">Select Your Role</label>

              <select
                id="signup-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
              </select>
            </div>

            {message && (
              <p className={
                message.includes('successfully')
                  ? 'edvia-signup-success'
                  : 'edvia-signup-error'
              }>
                {message}
              </p>
            )}

            <button
              type="submit"
              className="edvia-signup-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <span>→</span>}
            </button>

          </form>

          <p className="edvia-signup-login">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </p>

          <p className="edvia-signup-copyright">
            © 2026 EDVIA. All rights reserved.
          </p>

        </div>
      </section>

      <aside className="edvia-signup-visual">

        <div className="edvia-signup-visual-content">

          <div className="edvia-signup-tag">
            <span></span>
            YOUR JOURNEY BEGINS HERE
          </div>

          <h2>
            Dream big.
            <br />
            <span>Learn without limits.</span>
          </h2>

          <p>
            Build your knowledge, develop valuable skills,
            and create opportunities for the future you imagine.
          </p>

          <div className="edvia-signup-benefits">

            <div className="edvia-signup-benefit">
              <div className="edvia-signup-number">01</div>
              <div>
                <strong>Explore new skills</strong>
                <span>Discover learning opportunities</span>
              </div>
            </div>

            <div className="edvia-signup-benefit">
              <div className="edvia-signup-number">02</div>
              <div>
                <strong>Learn at your pace</strong>
                <span>Make progress every day</span>
              </div>
            </div>

            <div className="edvia-signup-benefit">
              <div className="edvia-signup-number">03</div>
              <div>
                <strong>Grow with confidence</strong>
                <span>Turn your learning into achievement</span>
              </div>
            </div>

          </div>

        </div>

        <div className="edvia-signup-decoration edvia-signup-decoration-one"></div>
        <div className="edvia-signup-decoration edvia-signup-decoration-two"></div>

      </aside>

    </main>
  )
}

export default Signup
