
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../App.css'
import './InstructorForms.css'

function EditLesson() {
  const { id, lessonId } = useParams()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [pdfUrl, setPdfUrl] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Fetch existing lesson details
  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const token = localStorage.getItem('token')

        if (!token) {
          navigate('/login')
          return
        }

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
          throw new Error(data.message || 'Unable to fetch course')
        }

        const course = data.course
        const lesson = course.lessons?.find(
          item => item._id === lessonId
        )

        if (!lesson) {
          throw new Error('Lesson not found')
        }

        setTitle(lesson.title || '')
        setDescription(lesson.description || '')
        setVideoUrl(lesson.videoUrl || '')
        setPdfUrl(lesson.pdfUrl || '')

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchLesson()
  }, [id, lessonId, navigate])

  // Save lesson changes
  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/courses/${id}/lessons/${lessonId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title,
            description,
            videoUrl,
            pdfUrl
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update lesson')
      }

      setMessage('Lesson updated successfully!')

    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="edvia-form-page">
        <section className="edvia-form-card">
          <p>Loading lesson details...</p>
        </section>
      </div>
    )
  }

  return (
    <div className="edvia-form-page">
      <header className="edvia-form-topbar">
        <h1 className="edvia-form-brand">EDVIA</h1>

        <button
          type="button"
          className="edvia-form-back"
          onClick={() => navigate('/instructor-dashboard')}
        >
          ← Back to Dashboard
        </button>
      </header>

      <main>
        <section className="edvia-form-card">
          <h1 className="edvia-form-heading">
            Edit Course Lesson
          </h1>

          <p className="edvia-form-subtitle">
            Update your lesson content and learning materials.
          </p>

          {message && (
            <p className="edvia-form-success">{message}</p>
          )}

          {error && (
            <p className="edvia-form-error">{error}</p>
          )}

          <form className="edvia-form" onSubmit={handleSubmit}>
            <label htmlFor="lesson-title">Lesson Title</label>

            <input
              id="lesson-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label htmlFor="lesson-description">
              Lesson Description
            </label>

            <textarea
              id="lesson-description"
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label htmlFor="lesson-video">
              YouTube Video URL
            </label>

            <input
              id="lesson-video"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />

            <label htmlFor="lesson-pdf">
              PDF Material URL
            </label>

            <input
              id="lesson-pdf"
              type="url"
              placeholder="Enter a publicly accessible PDF link"
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
            />

            <div className="edvia-form-actions">
              <button
                type="submit"
                className="edvia-form-primary"
                disabled={saving}
              >
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="edvia-form-secondary"
                onClick={() => navigate('/instructor-dashboard')}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default EditLesson
