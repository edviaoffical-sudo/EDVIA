
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './dashboard.css'

const API_URL = 'https://edvia-bis8.onrender.com/api'

function Dashboard() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const [courses, setCourses] = useState([])
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [enrollingCourseId, setEnrollingCourseId] = useState(null)

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [courseResponse, enrollmentResponse] = await Promise.all([
        fetch(`${API_URL}/courses`, { headers }),
        fetch(`${API_URL}/enrollments/my-courses`, { headers })
      ])

      const courseData = await courseResponse.json()
      const enrollmentData = await enrollmentResponse.json()

      if (!courseResponse.ok) {
        throw new Error(courseData.message || 'Unable to load courses')
      }

      if (!enrollmentResponse.ok) {
        throw new Error(
          enrollmentData.message || 'Unable to load enrolled courses'
        )
      }

      setCourses(
        Array.isArray(courseData)
          ? courseData
          : courseData.courses || []
      )

      setEnrolledCourses(
        Array.isArray(enrollmentData)
          ? enrollmentData
          : enrollmentData.enrollments || []
      )

    } catch (err) {
      console.error('Dashboard error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [navigate])

  const validEnrollments = enrolledCourses.filter(item => item.course)

  const averageProgress = validEnrollments.length > 0
    ? Math.round(
        validEnrollments.reduce(
          (total, item) => total + (Number(item.progress) || 0),
          0
        ) / validEnrollments.length
      )
    : 0

  const completedCourses = validEnrollments.filter(
    item => Number(item.progress) >= 100
  ).length

  const getInstructorName = course =>
    course.instructor?.name || 'EDVIA Instructor'

  const getEnrollment = courseId =>
    validEnrollments.find(
      item => String(item.course._id) === String(courseId)
    )

  // Free course enrollment
  const handleFreeEnrollment = async course => {
    try {
      setEnrollingCourseId(course._id)
      setError('')

      const token = localStorage.getItem('token')

      const response = await fetch(`${API_URL}/enrollments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course._id
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to enroll in course')
      }

      await fetchDashboard()

      navigate(`/course/${course._id}`)

    } catch (err) {
      console.error('Enrollment error:', err)
      setError(err.message)
    } finally {
      setEnrollingCourseId(null)
    }
  }

  // Free and paid course actions
  const handleCourseAction = course => {
    const enrollment = getEnrollment(course._id)

    if (enrollment) {
      navigate(`/course/${course._id}`)
      return
    }

    if (course.courseType === 'paid') {
      navigate(`/payment/${course._id}`)
      return
    }

    handleFreeEnrollment(course)
  }

  const renderCourseCard = (course, item = null) => {
    const isPaid = course.courseType === 'paid'
    const isEnrolled = Boolean(item)
    const isProcessing = enrollingCourseId === course._id

    const progress = Math.min(
      100,
      Math.max(0, Number(item?.progress) || 0)
    )

    return (
      <article
        className="edvia-dash-course-card"
        key={item?._id || course._id}
      >
        <div className="edvia-dash-course-image">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              onError={event => {
                event.currentTarget.style.display = 'none'
              }}
            />
          ) : (
            <div className="edvia-dash-course-placeholder">
              EDVIA
            </div>
          )}
        </div>

        <div className="edvia-dash-course-info">

          <span
            className={
              isPaid
                ? 'edvia-dash-paid-label'
                : 'edvia-dash-free-label'
            }
          >
            {isPaid
              ? `Premium Course • ₹${Number(course.price || 0).toLocaleString('en-IN')}`
              : 'Free Course'}
          </span>

          <h3>{course.title}</h3>

          <p className="edvia-dash-course-description">
            {course.description}
          </p>

          <div className="edvia-dash-course-details">
            <span>Category: {course.category}</span>
            <span>Level: {course.level}</span>
            <span>Instructor: {getInstructorName(course)}</span>
          </div>

          {isEnrolled && (
            <div className="edvia-dash-course-progress">
              <div className="edvia-dash-progress-heading">
                <span>Learning Progress</span>
                <strong>{progress}%</strong>
              </div>

              <div
                className="edvia-dash-progress-track"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin="0"
                aria-valuemax="100"
                aria-label={`${course.title} progress`}
              >
                <div
                  className="edvia-dash-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            className="edvia-dash-course-button"
            onClick={() => handleCourseAction(course)}
            disabled={isProcessing}
          >
            {isProcessing
              ? 'Enrolling...'
              : isEnrolled
                ? 'Continue Learning'
                : isPaid
                  ? 'Buy Course'
                  : 'Enroll Now'}
          </button>

        </div>
      </article>
    )
  }

  return (
    <div className="edvia-dash-page">
      <main className="edvia-dash-container">

        {/* WELCOME HEADER */}
        <section className="edvia-dash-welcome">
          <div>
            <span className="edvia-dash-eyebrow">
              STUDENT DASHBOARD
            </span>

            <h1>
              Welcome back, {user.name || 'Student'}!
            </h1>

            <p>
              Learn. Practice. Grow. Continue your learning journey with EDVIA.
            </p>
          </div>
        </section>

        {loading && (
          <div className="edvia-dash-message">
            Loading your learning dashboard...
          </div>
        )}

        {error && (
          <div className="edvia-dash-error" role="alert">
            {error}
          </div>
        )}

        {!loading && (
          <>

            {/* LEARNING STATISTICS */}
            <section className="edvia-dash-stats-section">
              <div className="edvia-dash-section-heading">
                <div>
                  <span className="edvia-dash-section-eyebrow">
                    YOUR OVERVIEW
                  </span>
                  <h2>Learning Statistics</h2>
                </div>
              </div>

              <div className="edvia-dash-stats-grid">

                <article className="edvia-dash-stat-card">
                  <div className="edvia-dash-stat-icon edvia-dash-blue-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
                      <path d="M4 5.5v15M8 7h8M8 11h8" />
                    </svg>
                  </div>

                  <div>
                    <span>Enrolled Courses</span>
                    <h3>{validEnrollments.length}</h3>
                    <p>Courses you're learning</p>
                  </div>
                </article>

                <article className="edvia-dash-stat-card">
                  <div className="edvia-dash-stat-icon edvia-dash-yellow-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="m8 12 2.5 2.5L16 9" />
                    </svg>
                  </div>

                  <div>
                    <span>Completed Courses</span>
                    <h3>{completedCourses}</h3>
                    <p>Courses successfully completed</p>
                  </div>
                </article>

                <article className="edvia-dash-stat-card edvia-dash-average-card">
                  <div className="edvia-dash-stat-icon edvia-dash-blue-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 19V5M4 19h16" />
                      <path d="m7 15 4-4 3 2 5-7" />
                    </svg>
                  </div>

                  <div className="edvia-dash-average-content">
                    <span>Average Progress</span>
                    <h3>{averageProgress}%</h3>

                    <div
                      className="edvia-dash-progress-track edvia-dash-average-progress"
                      role="progressbar"
                      aria-valuenow={averageProgress}
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-label="Average learning progress"
                    >
                      <div
                        className="edvia-dash-progress-fill"
                        style={{ width: `${averageProgress}%` }}
                      />
                    </div>

                    <p>Across your enrolled courses</p>
                  </div>
                </article>

              </div>
            </section>

            {/* QUICK ACCESS CARDS */}
            <section className="edvia-dash-quick-section">
              <div className="edvia-dash-quick-grid">

                <article className="edvia-dash-quick-card">
                  <div className="edvia-dash-quick-icon edvia-dash-quick-blue">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
                      <path d="M14 3v5h5M8 13h8M8 17h8" />
                    </svg>
                  </div>

                  <div className="edvia-dash-quick-content">
                    <h3>Assignments & Grades</h3>
                    <p>
                      Submit your assignments and check your grades and feedback.
                    </p>

                    <button
                      className="edvia-dash-secondary-button"
                      onClick={() => navigate('/student-assignments')}
                    >
                      My Assignments
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>

                <article className="edvia-dash-quick-card">
                  <div className="edvia-dash-quick-icon edvia-dash-quick-yellow">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="8" r="5" />
                      <path d="m8 12-1 9 5-3 5 3-1-9" />
                    </svg>
                  </div>

                  <div className="edvia-dash-quick-content">
                    <h3>My Certificates</h3>
                    <p>
                      View your achievements and course completion certificates.
                    </p>

                    <button
                      className="edvia-dash-secondary-button"
                      onClick={() => navigate('/certificates')}
                    >
                      View Certificates
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>

              </div>
            </section>

            {/* MY LEARNING */}
            <section className="edvia-dash-courses-section">
              <div className="edvia-dash-section-heading">
                <div>
                  <span className="edvia-dash-section-eyebrow">
                    PICK UP WHERE YOU LEFT OFF
                  </span>
                  <h2>My Learning</h2>
                  <p>
                    Continue learning from the courses you have joined.
                  </p>
                </div>

                <span className="edvia-dash-count">
                  {validEnrollments.length} enrolled
                </span>
              </div>

              {validEnrollments.length === 0 ? (
                <div className="edvia-dash-empty-state">
                  <div className="edvia-dash-empty-icon">📚</div>
                  <h3>No enrolled courses yet</h3>
                  <p>
                    Explore available courses below and start your learning journey.
                  </p>
                </div>
              ) : (
                <div className="edvia-dash-course-grid">
                  {validEnrollments.map(item =>
                    renderCourseCard(item.course, item)
                  )}
                </div>
              )}
            </section>

            {/* EXPLORE COURSES */}
            <section className="edvia-dash-courses-section">
              <div className="edvia-dash-section-heading">
                <div>
                  <span className="edvia-dash-section-eyebrow">
                    KEEP GROWING
                  </span>
                  <h2>Explore Courses</h2>
                  <p>
                    Discover new courses and develop your skills.
                  </p>
                </div>

                <span className="edvia-dash-count">
                  {courses.length} available
                </span>
              </div>

              {courses.length === 0 ? (
                <div className="edvia-dash-empty-state">
                  <div className="edvia-dash-empty-icon">🎓</div>
                  <h3>No courses available</h3>
                  <p>New courses will appear here when they are published.</p>
                </div>
              ) : (
                <div className="edvia-dash-course-grid">
                  {courses.map(course =>
                    renderCourseCard(
                      course,
                      getEnrollment(course._id)
                    )
                  )}
                </div>
              )}
            </section>

          </>
        )}

        <footer className="edvia-dash-footer">
          © 2026 EDVIA. All rights reserved.
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
