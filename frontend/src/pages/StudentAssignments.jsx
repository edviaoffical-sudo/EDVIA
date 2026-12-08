
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './StudentAssignments.css'

const API = 'https://edvia-bis8.onrender.com/api'

function StudentAssignments() {
  const navigate = useNavigate()

  const [courses, setCourses] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [assignments, setAssignments] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    const loadData = async () => {
      await fetchCourses()
      await fetchSubmissions()
    }

    loadData()
  }, [])

  // FETCH ENROLLED COURSES
  const fetchCourses = async () => {
    try {
      const response = await fetch(`${API}/enrollments/my-courses`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load courses')
      }

      const enrollments = Array.isArray(data)
        ? data
        : data.enrollments || []

      const courseList = enrollments
        .map(item => item.course)
        .filter(Boolean)

      setCourses(courseList)

      if (courseList.length > 0) {
        setSelectedCourse(courseList[0]._id)
        await fetchAssignments(courseList[0]._id)
      }
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // FETCH ASSIGNMENTS
  const fetchAssignments = async (courseId) => {
    try {
      setError('')
      setMessage('')

      const response = await fetch(
        `${API}/assignments/course/${courseId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load assignments')
      }

      setAssignments(
        Array.isArray(data)
          ? data
          : data.assignments || []
      )
    } catch (error) {
      setError(error.message)
      setAssignments([])
    }
  }

  // FETCH SUBMISSIONS
  const fetchSubmissions = async () => {
    try {
      const response = await fetch(
        `${API}/assignment-submissions/my-submissions`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load submissions')
      }

      setSubmissions(
        Array.isArray(data)
          ? data
          : data.submissions || []
      )
    } catch (error) {
      setError(error.message)
    }
  }

  // CHANGE COURSE
  const handleCourseChange = (courseId) => {
    setSelectedCourse(courseId)
    fetchAssignments(courseId)
  }

  // ANSWER INPUT
  const handleAnswerChange = (assignmentId, field, value) => {
    setAnswers(previous => ({
      ...previous,
      [assignmentId]: {
        ...previous[assignmentId],
        [field]: value
      }
    }))
  }

  // SUBMIT ASSIGNMENT
  const handleSubmit = async (assignment) => {
    const answer = answers[assignment._id] || {}

    const answerText = answer.answerText ?? ''
    const submissionUrl = answer.submissionUrl ?? ''

    if (!answerText.trim() && !submissionUrl.trim()) {
      setError('Please enter an answer or submission link.')
      return
    }

    try {
      setSavingId(assignment._id)
      setError('')
      setMessage('')

      const response = await fetch(
        `${API}/assignment-submissions/${assignment._id}/submit`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            answerText,
            submissionUrl
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Submission failed')
      }

      setMessage(
        data.message || 'Assignment submitted successfully!'
      )

      await fetchSubmissions()

      setAnswers(previous => {
        const updated = { ...previous }
        delete updated[assignment._id]
        return updated
      })
    } catch (error) {
      setError(error.message)
    } finally {
      setSavingId(null)
    }
  }

  // FIND SUBMISSION
  const getSubmission = (assignmentId) => {
    return submissions.find(item => {
      const submittedAssignment = item.assignment

      const submittedAssignmentId =
        typeof submittedAssignment === 'object'
          ? submittedAssignment?._id
          : submittedAssignment

      return String(submittedAssignmentId) === String(assignmentId)
    })
  }

  const gradedCount = submissions.filter(
    item => item.status === 'Graded'
  ).length

  const submittedCount = submissions.length
  const awaitingCount = submittedCount - gradedCount

  if (loading) {
    return (
      <div className="student-assignment-page">
        <div className="sa-loading">
          <div className="sa-spinner"></div>
          <p>Loading your assignments...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="student-assignment-page">

      <div className="sa-container">

        {/* HEADER */}
        <header className="sa-header">
          <div>
            <span className="sa-eyebrow">EDVIA LEARNING SPACE</span>
            <h1>My Assignments</h1>
            <p>Complete your tasks and track your academic performance.</p>
          </div>

          <button
            className="sa-back-button"
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </button>
        </header>

        {/* MESSAGES */}
        {error && (
          <div className="sa-alert sa-error">
            {error}
          </div>
        )}

        {message && (
          <div className="sa-alert sa-success">
            {message}
          </div>
        )}

        {/* SUMMARY */}
        <section className="sa-summary-grid">

          <div className="sa-summary-card">
            <div className="sa-summary-icon sa-icon-purple">▤</div>
            <div>
              <p>Total Submissions</p>
              <h2>{submittedCount}</h2>
            </div>
          </div>

          <div className="sa-summary-card">
            <div className="sa-summary-icon sa-icon-blue">✓</div>
            <div>
              <p>Graded Assignments</p>
              <h2>{gradedCount}</h2>
            </div>
          </div>

          <div className="sa-summary-card">
            <div className="sa-summary-icon sa-icon-orange">◷</div>
            <div>
              <p>Awaiting Grades</p>
              <h2>{awaitingCount}</h2>
            </div>
          </div>

        </section>

        {/* COURSE SECTION */}
        {courses.length === 0 ? (

          <section className="sa-empty-state">
            <div className="sa-empty-icon">▤</div>
            <h2>No Courses Yet</h2>
            <p>You are not enrolled in any courses yet.</p>
            <button
              className="sa-primary-button"
              onClick={() => navigate('/dashboard')}
            >
              Go to Dashboard
            </button>
          </section>

        ) : (

          <>

            {/* COURSE FILTER */}
            <section className="sa-course-filter">
              <div>
                <span className="sa-eyebrow">YOUR LEARNING</span>
                <h2>Course Assignments</h2>
                <p>Select a course to view its assignments.</p>
              </div>

              <div className="sa-select-wrapper">
                <label htmlFor="sa-course-select">Select Course</label>
                <select
                  id="sa-course-select"
                  value={selectedCourse}
                  onChange={event =>
                    handleCourseChange(event.target.value)
                  }
                >
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* ASSIGNMENTS */}
            <section className="sa-assignment-section">

              <div className="sa-section-heading">
                <div>
                  <h2>Available Assignments</h2>
                  <p>
                    {assignments.length} assignment
                    {assignments.length !== 1 ? 's' : ''} available
                  </p>
                </div>
              </div>

              {assignments.length === 0 ? (

                <div className="sa-empty-state">
                  <div className="sa-empty-icon">✦</div>
                  <h2>No Assignments Available</h2>
                  <p>
                    There are no assignments available for this course yet.
                  </p>
                </div>

              ) : (

                <div className="sa-assignment-list">

                  {assignments.map(assignment => {

                    const submission = getSubmission(assignment._id)

                    const deadline = assignment.dueDate
                      ? new Date(assignment.dueDate)
                      : null

                    const validDeadline =
                      deadline && !Number.isNaN(deadline.getTime())

                    const deadlinePassed =
                      validDeadline && new Date() > deadline

                    const isGraded = submission?.status === 'Graded'

                    const marks = Number(submission?.marksAwarded)
                    const maxMarks = Number(assignment.maxMarks)

                    const percentage =
                      isGraded && maxMarks > 0
                        ? ((marks / maxMarks) * 100).toFixed(1)
                        : null

                    const currentAnswer =
                      answers[assignment._id] || {}

                    return (

                      <article
                        className="sa-assignment-card"
                        key={assignment._id}
                      >

                        {/* CARD HEADER */}
                        <div className="sa-card-header">
                          <div>
                            <span className="sa-card-label">
                              ASSIGNMENT
                            </span>
                            <h3>{assignment.title}</h3>
                          </div>

                          <span className={`sa-status ${
                            isGraded
                              ? 'sa-status-graded'
                              : submission
                                ? 'sa-status-pending'
                                : 'sa-status-not-submitted'
                          }`}>
                            {submission
                              ? submission.status
                              : 'Not Submitted'}
                          </span>
                        </div>

                        {/* DESCRIPTION */}
                        <p className="sa-description">
                          {assignment.description}
                        </p>

                        {/* DETAILS */}
                        <div className="sa-details-grid">

                          <div className="sa-detail-item">
                            <span>Due Date</span>
                            <strong>
                              {validDeadline
                                ? deadline.toLocaleString()
                                : 'Not specified'}
                            </strong>
                          </div>

                          <div className="sa-detail-item">
                            <span>Maximum Marks</span>
                            <strong>
                              {assignment.maxMarks ?? 'Not specified'}
                            </strong>
                          </div>

                          <div className="sa-detail-item">
                            <span>Submitted On</span>
                            <strong>
                              {submission?.submittedAt
                                ? new Date(
                                    submission.submittedAt
                                  ).toLocaleString()
                                : 'Not submitted yet'}
                            </strong>
                          </div>

                        </div>

                        {/* GRADE RESULT */}
                        {isGraded && (

                          <div className="sa-result-panel">
                            <div className="sa-result-heading">
                              <div>
                                <span className="sa-eyebrow">
                                  YOUR RESULT
                                </span>
                                <h3>Assignment Grade</h3>
                              </div>

                              <div className="sa-marks">
                                <strong>{marks}</strong>
                                <span> / {maxMarks}</span>
                              </div>
                            </div>

                            {percentage !== null && (
                              <>
                                <div className="sa-score-line">
                                  <span>Score</span>
                                  <strong>{percentage}%</strong>
                                </div>

                                <div className="sa-progress-track">
                                  <div
                                    className="sa-progress-fill"
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        Math.max(0, Number(percentage))
                                      )}%`
                                    }}
                                  />
                                </div>
                              </>
                            )}

                            <div className="sa-feedback">
                              <strong>Instructor Feedback</strong>
                              <p>
                                {submission.feedback ||
                                  'No feedback provided.'}
                              </p>
                            </div>
                          </div>

                        )}

                        {/* PENDING GRADE */}
                        {submission && !isGraded && (
                          <div className="sa-pending-message">
                            Your assignment has been submitted and is awaiting instructor evaluation.
                          </div>
                        )}

                        {/* ANSWER FORM */}
                        <div className="sa-answer-section">
                          <h3>Your Answer</h3>

                          {deadlinePassed ? (

                            <div className="sa-deadline-message">
                              The submission deadline has passed.
                            </div>

                          ) : (

                            <>
                              <label htmlFor={`answer-${assignment._id}`}>
                                Written Answer
                              </label>

                              <textarea
                                id={`answer-${assignment._id}`}
                                rows="5"
                                placeholder="Write your answer here..."
                                value={
                                  currentAnswer.answerText ??
                                  submission?.answerText ??
                                  ''
                                }
                                onChange={event =>
                                  handleAnswerChange(
                                    assignment._id,
                                    'answerText',
                                    event.target.value
                                  )
                                }
                              />

                              <label htmlFor={`link-${assignment._id}`}>
                                Project or Document Link (Optional)
                              </label>

                              <input
                                id={`link-${assignment._id}`}
                                type="url"
                                placeholder="https://example.com/your-project"
                                value={
                                  currentAnswer.submissionUrl ??
                                  submission?.submissionUrl ??
                                  ''
                                }
                                onChange={event =>
                                  handleAnswerChange(
                                    assignment._id,
                                    'submissionUrl',
                                    event.target.value
                                  )
                                }
                              />

                              <div className="sa-submit-row">
                                <span>
                                  You can update your submission before the deadline.
                                </span>

                                <button
                                  className="sa-primary-button"
                                  onClick={() => handleSubmit(assignment)}
                                  disabled={savingId === assignment._id}
                                >
                                  {savingId === assignment._id
                                    ? 'Submitting...'
                                    : submission
                                      ? 'Update Submission →'
                                      : 'Submit Assignment →'}
                                </button>
                              </div>
                            </>
                          )}
                        </div>

                      </article>
                    )
                  })}

                </div>
              )}

            </section>

          </>
        )}

      </div>
    </main>
  )
}

export default StudentAssignments
