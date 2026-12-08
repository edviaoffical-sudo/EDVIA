
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../App.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(
        'https://edvia-bis8.onrender.com/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      if (!data.token || !data.user || !data.user.role) {
        throw new Error('Invalid login response from server')
      }

      if (!['student', 'instructor', 'admin'].includes(data.user.role)) {
        throw new Error('Invalid account role')
      }

      // Verify the selected role
      if (data.user.role !== role) {
        throw new Error(
          `This account is registered as ${data.user.role}. Please select the correct role.`
        )
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      if (data.user.role === 'admin') {
        navigate('/admin-dashboard', { replace: true })
      } else if (data.user.role === 'instructor') {
        navigate('/instructor-dashboard', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="edvia-login">
      <section className="edvia-login-panel">
        <div className="edvia-login-form-area">

          <Link to="/" className="edvia-login-brand">
            EDVIA<span>.</span>
          </Link>

          <div className="edvia-login-heading">
            <span className="edvia-login-eyebrow">WELCOME BACK</span>

            <h1>
              Continue your <span>learning journey.</span>
            </h1>

            <p>
              Sign in to access your courses, track your progress,
              and keep growing.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="edvia-login-form">

            <div className="edvia-login-role-section">
              <label className="edvia-login-role-title">
                I am logging in as
              </label>

              <div className="edvia-login-role-options">

                <button
                  type="button"
                  className={`edvia-login-role-option ${role === 'student' ? 'active' : ''}`}
                  onClick={() => {
                    setRole('student')
                    setMessage('')
                  }}
                >
                  <span className="edvia-role-icon">🎓</span>
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  className={`edvia-login-role-option ${role === 'instructor' ? 'active' : ''}`}
                  onClick={() => {
                    setRole('instructor')
                    setMessage('')
                  }}
                >
                  <span className="edvia-role-icon">👩‍🏫</span>
                  <span>Instructor</span>
                </button>

                <button
                  type="button"
                  className={`edvia-login-role-option ${role === 'admin' ? 'active' : ''}`}
                  onClick={() => {
                    setRole('admin')
                    setMessage('')
                  }}
                >
                  <span className="edvia-role-icon">🛡️</span>
                  <span>Admin</span>
                </button>

              </div>
            </div>

            <div className="edvia-login-field">
              <label htmlFor="login-email">Email address</label>

              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="edvia-login-field">

              <div className="edvia-login-password-label">
                <label htmlFor="login-password">Password</label>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>

              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            {message && (
              <p className="edvia-login-error">{message}</p>
            )}

            <button
              type="submit"
              className="edvia-login-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in to EDVIA'}
              {!loading && <span>→</span>}
            </button>

          </form>

          <p className="edvia-login-signup">
            Don't have an account?
            <Link to="/signup"> Create an account</Link>
          </p>

          <p className="edvia-login-copyright">
            © 2026 EDVIA. All rights reserved.
          </p>

        </div>
      </section>

      <aside className="edvia-login-visual">

        <div className="edvia-login-visual-content">

          <div className="edvia-login-visual-tag">
            <span></span>
            YOUR FUTURE STARTS HERE
          </div>

          <h2>
            Learn today.
            <br />
            <span>Lead tomorrow.</span>
          </h2>

          <p>
            Every skill you learn brings you one step closer
            to the future you want to build.
          </p>

          <div className="edvia-login-visual-card">

            <div className="edvia-login-card-icon">01</div>

            <div>
              <strong>Keep moving forward</strong>
              <span>Learn. Practice. Grow.</span>
            </div>

          </div>

        </div>

        <div className="edvia-login-decoration edvia-login-decoration-one"></div>
        <div className="edvia-login-decoration edvia-login-decoration-two"></div>

      </aside>
    </main>
  )
}

export default Login
