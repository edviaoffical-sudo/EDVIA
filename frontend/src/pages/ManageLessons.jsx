
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../App.css'
import './ManageLessons.css'

function ManageLessons() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const token = localStorage.getItem('token')

        const response = await fetch(
          `https://edvia-bis8.onrender.com/api/courses/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load lessons')
        }

        setCourse(data.course || data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [id])

  if (loading) {
    return (
      <div className="manage-lessons-page">
        <p className="manage-lessons-loading">Loading lessons...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="manage-lessons-page">
        <p className="manage-lessons-error">{error}</p>
        <button onClick={() => navigate('/instructor-dashboard')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  const lessons = course?.lessons || []

  return (
    <main className="manage-lessons-page">

      <button
        className="manage-lessons-back"
        onClick={() => navigate('/instructor-dashboard')}
      >
        ← Back to Dashboard
      </button>

      <header className="manage-lessons-header">
        <div>
          <span className="manage-lessons-eyebrow">
            COURSE MANAGEMENT
          </span>

          <h1>Manage Lessons</h1>

          <p>
            View, organize and edit the lessons in your course.
          </p>
        </div>

        <div className="manage-lessons-count">
          <span>{lessons.length}</span>
          <small>Total Lessons</small>
        </div>
      </header>

      <section className="manage-lessons-course">
        <div className="manage-lessons-course-icon">
          {course?.title?.charAt(0)?.toUpperCase() || 'C'}
        </div>

        <div>
          <span>SELECTED COURSE</span>
          <h2>{course?.title}</h2>
          <p>{course?.category || 'Course'} · {course?.level || 'All levels'}</p>
        </div>
      </section>

      <section className="manage-lessons-list-section">

        <div className="manage-lessons-list-heading">
          <div>
            <h2>Course Lessons</h2>
            <p>Select a lesson to update its content.</p>
          </div>
        </div>

        {lessons.length === 0 ? (
          <div className="manage-lessons-empty">
            <h3>No lessons available</h3>
            <p>Add lessons to this course before editing them.</p>

            <button
              onClick={() => navigate(`/add-lesson/${id}`)}
            >
              + Add Lessons
            </button>
          </div>
        ) : (
          <div className="manage-lessons-list">

            {lessons.map((lesson, index) => (
              <article
                className="manage-lesson-item"
                key={lesson._id}
              >
                <div className="manage-lesson-number">
                  {String(index + 1).padStart(2, '0')}
                </div>

                <div className="manage-lesson-details">
                  <span>LESSON {String(index + 1).padStart(2, '0')}</span>
                  <h3>{lesson.title}</h3>
                  <p>
                    {lesson.description || 'No lesson description added.'}
                  </p>
                </div>

                <button
                  className="manage-lesson-edit-button"
                  onClick={() =>
                    navigate(`/edit-lesson/${id}/${lesson._id}`)
                  }
                >
                  Edit Lesson
                  <span>→</span>
                </button>
              </article>
            ))}

          </div>
        )}

      </section>
    </main>
  )
}

export default ManageLessons
