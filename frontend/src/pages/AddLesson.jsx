
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../App.css'
import './InstructorForms.css'

function AddLesson() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [pdfUrl, setPdfUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setMessage('')
    setError('')

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/courses/${id}/lessons`,
        {
          method: 'POST',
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
        throw new Error(data.message || 'Unable to add lesson')
      }

      setMessage('Lesson added successfully!')
      setTitle('')
      setDescription('')
      setVideoUrl('')
      setPdfUrl('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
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
          <h1 className="edvia-form-heading">Add Course Lesson</h1>

          <p className="edvia-form-subtitle">
            Create and organize learning content for your students.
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
              placeholder="Example: Introduction to Java"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label htmlFor="lesson-description">Lesson Description</label>
            <textarea
              id="lesson-description"
              placeholder="Describe what students will learn..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="4"
            />

            <label htmlFor="lesson-video">YouTube Video URL</label>
            <input
              id="lesson-video"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />

            <label htmlFor="lesson-pdf">PDF Material URL</label>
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
                disabled={loading}
              >
                {loading ? 'Adding Lesson...' : 'Add Lesson'}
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

export default AddLesson
