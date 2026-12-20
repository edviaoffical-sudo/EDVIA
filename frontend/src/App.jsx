
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate
} from 'react-router-dom'

import './App.css'

import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

import Dashboard from './pages/Dashboard'
import InstructorDashboard from './pages/InstructorDashboard'
import AdminDashboard from './pages/AdminDashboard'
import CreateCourse from './pages/CreateCourse'
import EditCourse from './pages/EditCourse'
import CourseDetails from './pages/CourseDetails'
import AddLesson from './pages/AddLesson'
import EditLesson from './pages/EditLesson'
import ManageLessons from './pages/ManageLessons'
import PaymentPage from './pages/PaymentPage'
import AICourseGenerator from './pages/AICourseGenerator'

import Quiz from './pages/Quiz'
import StudentQuiz from './pages/StudentQuiz'
import Assignments from './pages/Assignments'
import StudentAssignments from './pages/StudentAssignments'
import GradeAssignments from './pages/GradeAssignments'
import Certificates from './pages/Certificates'

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

const getDashboardPath = (role) => {
  if (role === 'admin') return '/admin-dashboard'
  if (role === 'instructor') return '/instructor-dashboard'
  return '/dashboard'
}

// Protected Routes
function ProtectedRoute({ role, children }) {
  const token = localStorage.getItem('token')
  const user = getCurrentUser()

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== role) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  return children
}

// Guest Routes
function GuestRoute({ children }) {
  const token = localStorage.getItem('token')
  const user = getCurrentUser()

  if (token && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />
  }

  return children
}

// Navigation Bar
function Navbar() {
  const navigate = useNavigate()
  const user = getCurrentUser()
  const token = localStorage.getItem('token')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  return (
    <nav className="navbar">
      <Link
        to={token && user ? getDashboardPath(user.role) : '/'}
        className="logo"
      >
        EDVIA
      </Link>

      <div className="nav-links">
        {!token || !user ? (
          <>
            <Link to="/">Home</Link>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        ) : (
          <>
            {user.role === 'student' && (
              <Link to="/dashboard">Student Dashboard</Link>
            )}

            {user.role === 'instructor' && (
              <Link to="/instructor-dashboard">
                Instructor Dashboard
              </Link>
            )}

            {user.role === 'admin' && (
              <Link to="/admin-dashboard">
                Admin Dashboard
              </Link>
            )}

            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  )
}

// Footer
function Footer() {
  return (
    <footer className="footer">
      <p>© 2026 EDVIA. All rights reserved.</p>
      <p>Learn. Practice. Grow.</p>
    </footer>
  )
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Guest Pages */}
        <Route
          path="/"
          element={
            <GuestRoute>
              <Home />
            </GuestRoute>
          }
        />

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <GuestRoute>
              <Signup />
            </GuestRoute>
          }
        />

        {/* Password Recovery */}
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

        {/* Student Pages */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="student">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/course/:id"
          element={
            <ProtectedRoute role="student">
              <CourseDetails />
            </ProtectedRoute>
          }
        />

        {/* Premium Course Payment */}
        <Route
          path="/payment/:courseId"
          element={
            <ProtectedRoute role="student">
              <PaymentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/take-quiz/:id"
          element={
            <ProtectedRoute role="student">
              <StudentQuiz />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-assignments"
          element={
            <ProtectedRoute role="student">
              <StudentAssignments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/certificates"
          element={
            <ProtectedRoute role="student">
              <Certificates />
            </ProtectedRoute>
          }
        />

        {/* Instructor Pages */}
        <Route
          path="/instructor-dashboard"
          element={
            <ProtectedRoute role="instructor">
              <InstructorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-course"
          element={
            <ProtectedRoute role="instructor">
              <CreateCourse />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-course/:id"
          element={
            <ProtectedRoute role="instructor">
              <EditCourse />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-lesson/:id"
          element={
            <ProtectedRoute role="instructor">
              <AddLesson />
            </ProtectedRoute>
          }
        />

        {/* Manage All Lessons */}
        <Route
          path="/manage-lessons/:id"
          element={
            <ProtectedRoute role="instructor">
              <ManageLessons />
            </ProtectedRoute>
          }
        />

        {/* Edit Existing Lesson */}
        <Route
          path="/edit-lesson/:id/:lessonId"
          element={
            <ProtectedRoute role="instructor">
              <EditLesson />
            </ProtectedRoute>
          }
        />

        {/* AI Course Generator */}
        <Route
          path="/ai-course-generator"
          element={
            <ProtectedRoute role="instructor">
              <AICourseGenerator />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-quiz/:courseId"
          element={
            <ProtectedRoute role="instructor">
              <Quiz />
            </ProtectedRoute>
          }
        />

        <Route
          path="/assignments"
          element={
            <ProtectedRoute role="instructor">
              <Assignments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/grade-assignments"
          element={
            <ProtectedRoute role="instructor">
              <GradeAssignments />
            </ProtectedRoute>
          }
        />

        {/* Admin Page */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Unknown Page */}
        <Route
          path="*"
          element={
            <Navigate
              to={
                localStorage.getItem('token')
                  ? getDashboardPath(getCurrentUser()?.role)
                  : '/login'
              }
              replace
            />
          }
        />
      </Routes>

      <Footer />
    </BrowserRouter>
  )
}

export default App
