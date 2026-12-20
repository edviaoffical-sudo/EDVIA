
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'
import './InstructorDashboard.css'

function InstructorDashboard() {
  const navigate = useNavigate()

  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [generatingId, setGeneratingId] = useState(null)

  const instructor = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('token')

        if (!token) {
          navigate('/login')
          return
        }

        const response = await fetch(
          'https://edvia-bis8.onrender.com/api/courses/my-courses',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch courses')
        }

        setCourses(
          Array.isArray(data) ? data : data.courses || []
        )
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [navigate])

  const totalLessons = courses.reduce(
    (total, course) => total + (course.lessons?.length || 0),
    0
  )

  const handleGenerateQuiz = async (courseId, courseTitle) => {
    try {
      setGeneratingId(courseId)
      setError('')

      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/quizzes/generate/${courseId}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Quiz generation failed')
      }

      alert(
        `${data.message}\n\nCourse: ${courseTitle}\nQuiz: ${data.quiz?.title || 'Generated'}\nQuestions: ${data.quiz?.questionCount || 'Already generated'}\nTotal Marks: ${data.quiz?.totalMarks ?? 'N/A'}`
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setGeneratingId(null)
    }
  }

  const handleDeleteCourse = async (courseId, courseTitle) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${courseTitle}"? This action cannot be undone.`
    )

    if (!confirmDelete) return

    try {
      setDeletingId(courseId)
      setError('')

      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/courses/${courseId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete course')
      }

      setCourses(previous =>
        previous.filter(course => course._id !== courseId)
      )

      alert('Course deleted successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="edvia-instructor">

      <header className="edvia-instructor-header">
        <div>
          <span className="edvia-instructor-label">
            INSTRUCTOR PORTAL
          </span>

          <h1>
            Welcome back, {instructor.name || 'Instructor'}!
          </h1>

          <p>
            Manage your courses and create meaningful learning experiences.
          </p>
        </div>

        <button
          className="edvia-instructor-primary"
          onClick={() => navigate('/create-course')}
        >
          + Create New Course
        </button>
      </header>

      <section className="edvia-instructor-stats">

        <article className="edvia-instructor-stat">
          <div className="edvia-instructor-stat-icon purple">C</div>
          <div>
            <span>Total Courses</span>
            <h2>{courses.length}</h2>
            <small>Courses you have created</small>
          </div>
        </article>

        <article className="edvia-instructor-stat">
          <div className="edvia-instructor-stat-icon blue">L</div>
          <div>
            <span>Total Lessons</span>
            <h2>{totalLessons}</h2>
            <small>Lessons across your courses</small>
          </div>
        </article>

        <article className="edvia-instructor-stat">
          <div className="edvia-instructor-stat-icon coral">E</div>
          <div>
            <span>Platform</span>
            <h2>EDVIA</h2>
            <small>Your teaching workspace</small>
          </div>
        </article>

      </section>

      <section className="edvia-instructor-section">

        <div className="edvia-instructor-section-heading">
          <div>
            <span className="edvia-instructor-label">
              YOUR WORKSPACE
            </span>

            <h2>Quick Actions</h2>

            <p>
              Everything you need to manage your teaching activities.
            </p>
          </div>
        </div>

        <div className="edvia-instructor-actions">

          <article className="edvia-instructor-action-card">
            <div className="edvia-instructor-action-icon purple">+</div>
            <h3>Create a Course</h3>
            <p>
              Build a course and share your knowledge with learners.
            </p>
            <button onClick={() => navigate('/create-course')}>
              Create Course <span>→</span>
            </button>
          </article>

          <article className="edvia-instructor-action-card">
            <div className="edvia-instructor-action-icon blue">AI</div>
            <h3>AI Course Generation</h3>
            <p>
              Generate course lessons and a final assessment using AI.
            </p>
            <button onClick={() => navigate('/ai-course-generator')}>
              Generate with AI <span>→</span>
            </button>
          </article>

          <article className="edvia-instructor-action-card">
            <div className="edvia-instructor-action-icon blue">A</div>
            <h3>Manage Assignments</h3>
            <p>
              Create assignments and manage student submissions.
            </p>
            <button onClick={() => navigate('/assignments')}>
              Manage Assignments <span>→</span>
            </button>
          </article>

          <article className="edvia-instructor-action-card">
            <div className="edvia-instructor-action-icon coral">G</div>
            <h3>Grade Submissions</h3>
            <p>
              Evaluate student work, award marks and provide feedback.
            </p>
            <button onClick={() => navigate('/grade-assignments')}>
              Open Grading <span>→</span>
            </button>
          </article>

        </div>
      </section>

      <section className="edvia-instructor-section">

        <div className="edvia-instructor-section-heading edvia-instructor-course-heading">
          <div>
            <span className="edvia-instructor-label">
              COURSE MANAGEMENT
            </span>

            <h2>My Courses</h2>

            <p>
              View and manage the courses you have created.
            </p>
          </div>

          <button
            className="edvia-instructor-outline"
            onClick={() => navigate('/create-course')}
          >
            + Add New Course
          </button>
        </div>

        {loading && (
          <div className="edvia-instructor-message">
            Loading your courses...
          </div>
        )}

        {error && (
          <div className="edvia-instructor-error">
            {error}
          </div>
        )}

        {!loading && !error && courses.length === 0 && (
          <div className="edvia-instructor-empty">
            <div className="edvia-instructor-empty-icon">+</div>

            <h3>No courses created yet</h3>

            <p>
              Start building your first course and help students learn new skills.
            </p>

            <button
              className="edvia-instructor-primary"
              onClick={() => navigate('/create-course')}
            >
              Create Your First Course
            </button>
          </div>
        )}

        {!loading && courses.length > 0 && (
          <div className="edvia-instructor-course-grid">

            {courses.map(course => (
              <article
                className="edvia-instructor-course-card"
                key={course._id}
              >

                <div className="edvia-instructor-course-image">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                    />
                  ) : (
                    <div className="edvia-instructor-course-placeholder">
                      EDVIA
                    </div>
                  )}
                </div>

                <div className="edvia-instructor-course-body">

                  <div className="edvia-instructor-course-tags">
                    <span>{course.category || 'General'}</span>
                    <span>{course.level || 'Beginner'}</span>
                  </div>

                  <h3>{course.title}</h3>

                  <p className="edvia-instructor-course-description">
                    {course.description || 'No course description available.'}
                  </p>

                  <div className="edvia-instructor-course-meta">
                    <span>
                      <strong>{course.lessons?.length || 0}</strong> Lessons
                    </span>
                  </div>

                  {/* EDIT INDIVIDUAL LESSONS */}
                  <div style={{ marginTop: '16px' }}>
                    <h4 style={{ marginBottom: '10px' }}>
                      Manage Lessons
                    </h4>

                    {course.lessons?.length > 0 ? (
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px'
                      }}>
                        {course.lessons.map((lesson, index) => (
                          <div
                            key={lesson._id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '10px',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px'
                            }}
                          >
                            <span style={{ fontSize: '14px' }}>
                              {index + 1}. {lesson.title}
                            </span>

                            <button
                              type="button"
                              className="edvia-instructor-edit"
                              onClick={() =>
                                navigate(
                                  `/edit-lesson/${course._id}/${lesson._id}`
                                )
                              }
                            >
                              Edit Lesson
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ fontSize: '14px', color: '#777' }}>
                        No lessons added yet.
                      </p>
                    )}
                  </div>

                  {/* EXISTING COURSE ACTIONS */}
                  <div className="edvia-instructor-course-actions">

                    <div className="edvia-instructor-course-actions-row">
                      <button
                        type="button"
                        className="edvia-instructor-edit"
                        onClick={() => navigate(`/edit-course/${course._id}`)}
                      >
                        Edit Course
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate(`/add-lesson/${course._id}`)}
                      >
                        Add Lessons
                      </button>
                    </div>

                    <div className="edvia-instructor-course-actions-row">
                      <button
                        type="button"
                        onClick={() =>
                          handleGenerateQuiz(course._id, course.title)
                        }
                        disabled={generatingId === course._id}
                      >
                        {generatingId === course._id
                          ? 'Generating...'
                          : 'Generate Final Quiz'}
                      </button>

                      <button
                        type="button"
                        className="edvia-instructor-delete"
                        onClick={() =>
                          handleDeleteCourse(course._id, course.title)
                        }
                        disabled={deletingId === course._id}
                      >
                        {deletingId === course._id
                          ? 'Deleting...'
                          : 'Delete Course'}
                      </button>
                    </div>

                  </div>
                </div>
              </article>
            ))}

          </div>
        )}

      </section>
    </main>
  )
}

export default InstructorDashboard
