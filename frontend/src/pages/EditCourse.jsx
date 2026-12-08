
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../App.css'
import './InstructorForms.css'

function EditCourse() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    level: 'Beginner',
    thumbnail: ''
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCourse = async () => {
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
          throw new Error(data.message || 'Unable to load course')
        }

        setFormData({
          title: data.course.title || '',
          description: data.course.description || '',
          category: data.course.category || '',
          level: data.course.level || 'Beginner',
          thumbnail: data.course.thumbnail || ''
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [id, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/courses/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update course')
      }

      alert('Course updated successfully!')
      navigate('/instructor-dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="edvia-form-page">
        <div className="edvia-form-status">
          <h2>Loading Course</h2>
          <p>Please wait while we load your course details...</p>
        </div>
      </div>
    )
  }

  if (error && !formData.title) {
    return (
      <div className="edvia-form-page">
        <div className="edvia-form-status">
          <h2>Unable to Load Course</h2>
          <p className="edvia-form-error">{error}</p>

          <button
            type="button"
            onClick={() => navigate('/instructor-dashboard')}
          >
            Back to Dashboard
          </button>
        </div>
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
          <h1 className="edvia-form-heading">Edit Course</h1>

          <p className="edvia-form-subtitle">
            Update your course information and keep your learning content organized.
          </p>

          {error && (
            <p className="edvia-form-error">{error}</p>
          )}

          <form className="edvia-form" onSubmit={handleSubmit}>
            <label htmlFor="course-title">Course Title</label>
            <input
              id="course-title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter course title"
              required
            />

            <label htmlFor="course-description">Course Description</label>
            <textarea
              id="course-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter course description"
              rows="5"
              required
            />

            <label htmlFor="course-category">Category</label>
            <input
              id="course-category"
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="Enter course category"
              required
            />

            <label htmlFor="course-level">Course Level</label>
            <select
              id="course-level"
              name="level"
              value={formData.level}
              onChange={handleChange}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <label htmlFor="course-thumbnail">Thumbnail Image URL</label>
            <input
              id="course-thumbnail"
              type="url"
              name="thumbnail"
              value={formData.thumbnail}
              onChange={handleChange}
              placeholder="Enter thumbnail image URL"
            />

            <div className="edvia-form-actions">
              <button
                type="submit"
                className="edvia-form-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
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

export default EditCourse
