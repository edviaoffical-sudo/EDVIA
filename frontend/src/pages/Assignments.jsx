
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'https://edvia-bis8.onrender.com/api'

function Assignments() {
  const navigate = useNavigate()

  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const isInstructor = user.role === 'instructor'

  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [assignments, setAssignments] = useState([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [maxMarks, setMaxMarks] = useState('100')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  }

  // LOAD COURSES
  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      setLoading(true)
      setError('')

      const endpoint = isInstructor
        ? `${API}/courses/my-courses`
        : `${API}/enrollments/my-courses`

      const response = await fetch(endpoint, { headers })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load courses.')
      }

      let list = []

      if (isInstructor) {
        list = Array.isArray(data)
          ? data
          : Array.isArray(data.courses)
            ? data.courses
            : []
      } else {
        const enrollments = Array.isArray(data)
          ? data
          : Array.isArray(data.enrollments)
            ? data.enrollments
            : []

        list = enrollments
          .map(item => item.course)
          .filter(Boolean)
      }

      setCourses(list)

      if (list.length > 0) {
        setCourseId(list[0]._id)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // LOAD ASSIGNMENTS WHEN COURSE CHANGES
  useEffect(() => {
    if (courseId && token) {
      loadAssignments(courseId)
    } else {
      setAssignments([])
    }
  }, [courseId])

  const loadAssignments = async (id) => {
    try {
      setError('')

      const response = await fetch(
        `${API}/assignments/course/${id}`,
        { headers }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load assignments.')
      }

      setAssignments(
        Array.isArray(data)
          ? data
          : Array.isArray(data.assignments)
            ? data.assignments
            : []
      )
    } catch (err) {
      setError(err.message)
      setAssignments([])
    }
  }

  // CREATE ASSIGNMENT
  const handleCreate = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    if (!courseId) {
      setError('Please select a course.')
      return
    }

    if (!title.trim() || !description.trim() || !dueDate) {
      setError('Please complete all assignment fields.')
      return
    }

    if (!Number.isFinite(Number(maxMarks)) || Number(maxMarks) < 1) {
      setError('Maximum marks must be at least 1.')
      return
    }

    const parsedDate = new Date(dueDate)

    if (Number.isNaN(parsedDate.getTime())) {
      setError('Please select a valid due date.')
      return
    }

    try {
      setSaving(true)

      const response = await fetch(`${API}/assignments`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          courseId,
          dueDate: parsedDate.toISOString(),
          maxMarks: Number(maxMarks)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Assignment creation failed.')
      }

      setMessage('Assignment created successfully!')

      setTitle('')
      setDescription('')
      setDueDate('')
      setMaxMarks('100')

      await loadAssignments(courseId)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return 'Not specified'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  if (loading) {
    return (
      <div style={styles.center}>
        Loading assignments...
      </div>
    )
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>

        <button
          style={styles.back}
          onClick={() => navigate(
            isInstructor
              ? '/instructor-dashboard'
              : '/dashboard'
          )}
        >
          ← Back to Dashboard
        </button>

        <div style={styles.header}>
          <h1 style={styles.heading}>
            Assignment Management
          </h1>

          <p style={styles.subtitle}>
            {isInstructor
              ? 'Create and manage assignments for your courses.'
              : 'View assignments from your enrolled courses.'}
          </p>
        </div>

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {message && (
          <div style={styles.success}>
            {message}
          </div>
        )}

        {courses.length === 0 ? (
          <section style={styles.card}>
            <h2>No Courses Found</h2>
            <p>
              {isInstructor
                ? 'Create a course before adding assignments.'
                : 'Enroll in a course to view assignments.'}
            </p>
          </section>
        ) : (
          <>
            {/* COURSE SELECTION */}
            <section style={styles.card}>
              <label style={styles.label}>
                Select Course
              </label>

              <select
                style={styles.input}
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
              >
                {courses.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </section>

            {/* INSTRUCTOR CREATE FORM */}
            {isInstructor && (
              <section style={styles.card}>
                <h2 style={styles.cardHeading}>
                  + Create New Assignment
                </h2>

                <form onSubmit={handleCreate}>

                  <label style={styles.label}>
                    Assignment Title
                  </label>

                  <input
                    type="text"
                    style={styles.input}
                    placeholder="Enter assignment title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />

                  <label style={styles.label}>
                    Description
                  </label>

                  <textarea
                    style={styles.textarea}
                    placeholder="Enter assignment instructions"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />

                  <label style={styles.label}>
                    Due Date
                  </label>

                  <input
                    type="datetime-local"
                    style={styles.input}
                    value={dueDate}
                    min={new Date(
                      Date.now() - new Date().getTimezoneOffset() * 60000
                    ).toISOString().slice(0, 16)}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />

                  <label style={styles.label}>
                    Maximum Marks
                  </label>

                  <input
                    type="number"
                    min="1"
                    style={styles.input}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    required
                  />

                  <button
                    type="submit"
                    style={styles.createButton}
                    disabled={saving}
                  >
                    {saving
                      ? 'Creating Assignment...'
                      : '+ Create Assignment'}
                  </button>

                </form>
              </section>
            )}

            {/* ASSIGNMENT LIST */}
            <section style={styles.listSection}>
              <h2 style={styles.sectionHeading}>
                Assignments
              </h2>

              {assignments.length === 0 ? (
                <div style={styles.card}>
                  <h3>No Assignments Yet</h3>
                  <p>
                    No assignments have been created for this course.
                  </p>
                </div>
              ) : (
                <div style={styles.grid}>
                  {assignments.map(assignment => (
                    <article
                      key={assignment._id}
                      style={styles.assignmentCard}
                    >
                      <h3>{assignment.title}</h3>

                      <p style={styles.descriptionText}>
                        {assignment.description}
                      </p>

                      <p>
                        <strong>Due Date:</strong>{' '}
                        {formatDate(assignment.dueDate)}
                      </p>

                      <p>
                        <strong>Maximum Marks:</strong>{' '}
                        {assignment.maxMarks}
                      </p>

                      <span style={styles.badge}>
                        Assignment
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}

// STYLES
const styles = {
  page: {
    minHeight: '75vh',
    background: '#f4f5fb',
    padding: '35px 20px',
    color: '#20243a'
  },

  container: {
    maxWidth: '950px',
    margin: '0 auto'
  },

  center: {
    minHeight: '65vh',
    display: 'grid',
    placeItems: 'center',
    fontSize: '18px'
  },

  back: {
    border: 'none',
    background: 'transparent',
    color: '#5145cd',
    cursor: 'pointer',
    marginBottom: '20px',
    fontSize: '15px'
  },

  header: {
    marginBottom: '25px'
  },

  heading: {
    fontSize: '30px',
    marginBottom: '8px'
  },

  subtitle: {
    color: '#687086'
  },

  card: {
    background: '#fff',
    padding: '25px',
    borderRadius: '14px',
    marginBottom: '25px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
  },

  cardHeading: {
    marginTop: 0,
    marginBottom: '20px'
  },

  label: {
    display: 'block',
    fontWeight: '600',
    margin: '15px 0 8px'
  },

  input: {
    display: 'block',
    width: '100%',
    padding: '13px',
    border: '1px solid #d8dbea',
    borderRadius: '8px',
    background: '#fff',
    fontSize: '15px',
    boxSizing: 'border-box'
  },

  textarea: {
    display: 'block',
    width: '100%',
    minHeight: '110px',
    padding: '13px',
    border: '1px solid #d8dbea',
    borderRadius: '8px',
    fontSize: '15px',
    boxSizing: 'border-box',
    resize: 'vertical'
  },

  createButton: {
    width: '100%',
    marginTop: '22px',
    padding: '14px',
    border: 'none',
    borderRadius: '8px',
    background: '#5145cd',
    color: '#fff',
    fontWeight: '600',
    fontSize: '16px',
    cursor: 'pointer'
  },

  listSection: {
    marginTop: '30px'
  },

  sectionHeading: {
    marginBottom: '18px'
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '18px'
  },

  assignmentCard: {
    background: '#fff',
    padding: '22px',
    borderRadius: '12px',
    boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
    overflowWrap: 'anywhere'
  },

  descriptionText: {
    color: '#687086',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap'
  },

  badge: {
    display: 'inline-block',
    padding: '6px 12px',
    borderRadius: '20px',
    background: '#eeedff',
    color: '#5145cd',
    fontSize: '12px',
    fontWeight: '600'
  },

  error: {
    background: '#feecec',
    color: '#b42318',
    padding: '13px',
    borderRadius: '8px',
    marginBottom: '18px'
  },

  success: {
    background: '#e8f8ee',
    color: '#18713a',
    padding: '13px',
    borderRadius: '8px',
    marginBottom: '18px'
  }
}

export default Assignments
