
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './GradeAssignments.css'

const API = 'https://edvia-bis8.onrender.com/api'

function GradeAssignments() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const [courses, setCourses] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [assignments, setAssignments] = useState([])
  const [selectedAssignment, setSelectedAssignment] = useState('')
  const [submissions, setSubmissions] = useState([])
  const [grades, setGrades] = useState({})
  const [loading, setLoading] = useState(true)
  const [submissionsLoading, setSubmissionsLoading] = useState(false)
  const [savingId, setSavingId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        if (!token) {
          navigate('/login')
          return
        }

        const response = await fetch(`${API}/courses/my-courses`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load courses')
        }

        const courseList = Array.isArray(data)
          ? data
          : data.courses || []

        setCourses(courseList)

        if (courseList.length > 0) {
          setSelectedCourse(courseList[0]._id)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [token, navigate])

  useEffect(() => {
    if (!selectedCourse || !token) return

    const fetchAssignments = async () => {
      try {
        setError('')
        setMessage('')
        setAssignments([])
        setSelectedAssignment('')
        setSubmissions([])
        setGrades({})

        const response = await fetch(
          `${API}/assignments/course/${selectedCourse}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load assignments')
        }

        const list = Array.isArray(data)
          ? data
          : data.assignments || []

        setAssignments(list)
      } catch (err) {
        setError(err.message)
      }
    }

    fetchAssignments()
  }, [selectedCourse, token])

  useEffect(() => {
    if (!selectedAssignment || !token) return

    const fetchSubmissions = async () => {
      try {
        setError('')
        setMessage('')
        setSubmissions([])
        setGrades({})
        setSubmissionsLoading(true)

        const response = await fetch(
          `${API}/assignment-submissions/${selectedAssignment}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load submissions')
        }

        const list = Array.isArray(data)
          ? data
          : data.submissions || []

        setSubmissions(list)

        const initialGrades = {}

        list.forEach(submission => {
          initialGrades[submission._id] = {
            marksAwarded: submission.marksAwarded ?? '',
            feedback: submission.feedback || ''
          }
        })

        setGrades(initialGrades)
      } catch (err) {
        setError(err.message)
      } finally {
        setSubmissionsLoading(false)
      }
    }

    fetchSubmissions()
  }, [selectedAssignment, token])

  const handleGradeChange = (submissionId, field, value) => {
    setGrades(previous => ({
      ...previous,
      [submissionId]: {
        ...previous[submissionId],
        [field]: value
      }
    }))
  }

  const handleSaveGrade = async submission => {
    const grade = grades[submission._id]
    const maxMarks = Number(submission.assignment?.maxMarks)

    if (
      grade?.marksAwarded === '' ||
      grade?.marksAwarded === undefined
    ) {
      setError('Please enter the marks awarded.')
      return
    }

    const marks = Number(grade.marksAwarded)

    if (
      !Number.isFinite(marks) ||
      marks < 0 ||
      marks > maxMarks
    ) {
      setError(`Marks must be between 0 and ${maxMarks}.`)
      return
    }

    try {
      setSavingId(submission._id)
      setError('')
      setMessage('')

      const response = await fetch(
        `${API}/assignment-submissions/grade/${submission._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            marksAwarded: marks,
            feedback: grade.feedback || ''
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save grade')
      }

      setSubmissions(previous =>
        previous.map(item =>
          item._id === submission._id
            ? {
                ...item,
                status: 'Graded',
                marksAwarded: marks,
                feedback: grade.feedback || ''
              }
            : item
        )
      )

      setMessage(`Grade saved successfully for ${submission.student?.name || 'student'}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingId('')
    }
  }

  const gradedCount = submissions.filter(
    submission => submission.status === 'Graded'
  ).length

  const pendingCount = submissions.length - gradedCount

  if (loading) {
    return (
      <div className="grade-page">
        <div className="grade-loading">
          <div className="grade-spinner"></div>
          <p>Loading your grading workspace...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grade-page">
      <main className="grade-container">

        <button
          className="grade-back-button"
          onClick={() => navigate('/instructor-dashboard')}
        >
          <span>←</span> Back to Dashboard
        </button>

        <header className="grade-header">
          <div>
            <span className="grade-eyebrow">INSTRUCTOR WORKSPACE</span>
            <h1>Assignment Grading</h1>
            <p>
              Review student submissions, evaluate performance
              and provide meaningful feedback.
            </p>
          </div>

          <div className="grade-header-icon">
            <span>✎</span>
          </div>
        </header>

        {error && (
          <div className="grade-alert grade-alert-error">
            <span>!</span>
            {error}
          </div>
        )}

        {message && (
          <div className="grade-alert grade-alert-success">
            <span>✓</span>
            {message}
          </div>
        )}

        <section className="grade-summary-grid">
          <article className="grade-summary-card">
            <div className="grade-summary-icon">▤</div>
            <div>
              <span>Total Courses</span>
              <strong>{courses.length}</strong>
            </div>
          </article>

          <article className="grade-summary-card">
            <div className="grade-summary-icon">▣</div>
            <div>
              <span>Total Assignments</span>
              <strong>{assignments.length}</strong>
            </div>
          </article>

          <article className="grade-summary-card">
            <div className="grade-summary-icon">✓</div>
            <div>
              <span>Graded Submissions</span>
              <strong>{gradedCount}</strong>
            </div>
          </article>

          <article className="grade-summary-card">
            <div className="grade-summary-icon">◷</div>
            <div>
              <span>Pending Submissions</span>
              <strong>{pendingCount}</strong>
            </div>
          </article>
        </section>

        {courses.length === 0 ? (
          <section className="grade-empty-state">
            <div className="grade-empty-icon">▤</div>
            <h2>No courses available</h2>
            <p>
              Create a course before reviewing student assignments.
            </p>
            <button
              onClick={() => navigate('/instructor-dashboard')}
              className="grade-primary-button"
            >
              Go to Dashboard
            </button>
          </section>
        ) : (
          <>
            <section className="grade-selection-panel">
              <div className="grade-section-heading">
                <span className="grade-section-number">01</span>
                <div>
                  <h2>Select Your Course</h2>
                  <p>Choose the course whose assignments you want to grade.</p>
                </div>
              </div>

              <div className="grade-field">
                <label htmlFor="grade-course">Course</label>
                <select
                  id="grade-course"
                  value={selectedCourse}
                  onChange={e => setSelectedCourse(e.target.value)}
                >
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            <section className="grade-selection-panel">
              <div className="grade-section-heading">
                <span className="grade-section-number">02</span>
                <div>
                  <h2>Select Assignment</h2>
                  <p>Choose an assignment to view student submissions.</p>
                </div>
              </div>

              <div className="grade-field">
                <label htmlFor="grade-assignment">Assignment</label>
                <select
                  id="grade-assignment"
                  value={selectedAssignment}
                  onChange={e => setSelectedAssignment(e.target.value)}
                  disabled={assignments.length === 0}
                >
                  <option value="">Choose an assignment</option>
                  {assignments.map(assignment => (
                    <option key={assignment._id} value={assignment._id}>
                      {assignment.title}
                    </option>
                  ))}
                </select>

                {assignments.length === 0 && (
                  <span className="grade-field-hint">
                    No assignments found for this course.
                  </span>
                )}
              </div>
            </section>
          </>
        )}

        {selectedAssignment && (
          <section className="grade-submissions-section">
            <div className="grade-submissions-heading">
              <div className="grade-section-heading">
                <span className="grade-section-number">03</span>
                <div>
                  <h2>Student Submissions</h2>
                  <p>Review each submission and record the student's grade.</p>
                </div>
              </div>

              <span className="grade-submission-count">
                {submissions.length} Submissions
              </span>
            </div>

            {submissionsLoading ? (
              <div className="grade-empty-state">
                <div className="grade-spinner"></div>
                <p>Loading student submissions...</p>
              </div>
            ) : submissions.length === 0 ? (
              <div className="grade-empty-state">
                <div className="grade-empty-icon">▣</div>
                <h3>No submissions yet</h3>
                <p>
                  Student submissions will appear here once they submit
                  this assignment.
                </p>
              </div>
            ) : (
              <div className="grade-student-list">
                {submissions.map((submission, index) => {
                  const assignment = submission.assignment || {}
                  const student = submission.student || {}
                  const grade = grades[submission._id] || {}
                  const isGraded = submission.status === 'Graded'

                  return (
                    <article
                      className="grade-student-card"
                      key={submission._id}
                    >
                      <div className="grade-student-top">
                        <div className="grade-student-profile">
                          <div className="grade-student-avatar">
                            {(student.name || 'S').charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <span className="grade-student-label">
                              STUDENT {String(index + 1).padStart(2, '0')}
                            </span>
                            <h3>{student.name || 'Student'}</h3>
                            <p>{student.email || 'Email not available'}</p>
                          </div>
                        </div>

                        <span
                          className={`grade-status ${
                            isGraded ? 'grade-status-done' : 'grade-status-pending'
                          }`}
                        >
                          <span></span>
                          {submission.status || 'Pending'}
                        </span>
                      </div>

                      <div className="grade-submission-details">
                        <div>
                          <span>Submitted On</span>
                          <strong>
                            {submission.submittedAt
                              ? new Date(submission.submittedAt).toLocaleString()
                              : 'Not available'}
                          </strong>
                        </div>

                        <div>
                          <span>Maximum Marks</span>
                          <strong>{assignment.maxMarks ?? 'Not available'}</strong>
                        </div>

                        {isGraded && (
                          <div>
                            <span>Marks Awarded</span>
                            <strong>
                              {submission.marksAwarded ?? 'Not available'}
                            </strong>
                          </div>
                        )}
                      </div>

                      <div className="grade-answer-section">
                        <h4>Student Answer</h4>
                        <div className="grade-answer-box">
                          {submission.answerText
                            ? submission.answerText
                            : 'No written answer provided.'}
                        </div>

                        {submission.submissionUrl && (
                          <a
                            className="grade-file-link"
                            href={submission.submissionUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            ↗ View Submitted File / Link
                          </a>
                        )}
                      </div>

                      <div className="grade-divider"></div>

                      <div className="grade-evaluation-heading">
                        <div>
                          <h4>Evaluation</h4>
                          <p>Enter marks and share feedback with the student.</p>
                        </div>
                      </div>

                      <div className="grade-evaluation-fields">
                        <div className="grade-field">
                          <label htmlFor={`marks-${submission._id}`}>
                            Marks Awarded
                          </label>
                          <div className="grade-marks-input">
                            <input
                              id={`marks-${submission._id}`}
                              type="number"
                              min="0"
                              max={assignment.maxMarks}
                              step="any"
                              value={grade.marksAwarded ?? ''}
                              onChange={e =>
                                handleGradeChange(
                                  submission._id,
                                  'marksAwarded',
                                  e.target.value
                                )
                              }
                              placeholder="Enter marks"
                            />
                            <span>
                              / {assignment.maxMarks ?? '—'}
                            </span>
                          </div>
                        </div>

                        <div className="grade-field grade-feedback-field">
                          <label htmlFor={`feedback-${submission._id}`}>
                            Instructor Feedback
                          </label>
                          <textarea
                            id={`feedback-${submission._id}`}
                            rows="4"
                            value={grade.feedback || ''}
                            onChange={e =>
                              handleGradeChange(
                                submission._id,
                                'feedback',
                                e.target.value
                              )
                            }
                            placeholder="Write constructive feedback for the student..."
                          />
                        </div>
                      </div>

                      <div className="grade-card-footer">
                        <span>
                          {isGraded
                            ? 'You can update this grade at any time.'
                            : 'Please review the submission before grading.'}
                        </span>

                        <button
                          className="grade-save-button"
                          onClick={() => handleSaveGrade(submission)}
                          disabled={savingId === submission._id}
                        >
                          {savingId === submission._id
                            ? 'Saving...'
                            : isGraded
                              ? 'Update Grade'
                              : 'Save Grade'}
                          <span>→</span>
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        )}

        <footer className="grade-footer">
          <span>EDVIA</span>
          <p>Supporting meaningful learning, one evaluation at a time.</p>
        </footer>

      </main>
    </div>
  )
}

export default GradeAssignments
