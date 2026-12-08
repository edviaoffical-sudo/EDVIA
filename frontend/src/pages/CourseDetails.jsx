import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../App.css'

// Convert YouTube URLs into embeddable video URLs
function getYoutubeEmbedUrl(url) {
  if (!url) return ''

  try {
    const parsedUrl = new URL(url)
    const hostname = parsedUrl.hostname.replace('www.', '')
    let videoId = ''

    if (hostname === 'youtube.com' || hostname === 'm.youtube.com') {
      if (parsedUrl.pathname === '/watch') {
        videoId = parsedUrl.searchParams.get('v')
      } else if (
        parsedUrl.pathname.startsWith('/embed/') ||
        parsedUrl.pathname.startsWith('/shorts/')
      ) {
        videoId = parsedUrl.pathname.split('/')[2]
      }
    } else if (hostname === 'youtu.be') {
      videoId = parsedUrl.pathname.split('/')[1]
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return ''
    }

    return `https://www.youtube.com/embed/${videoId}`
  } catch {
    return ''
  }
}

function CourseDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enrolled, setEnrolled] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [selectedLessonIndex, setSelectedLessonIndex] = useState(0)

  // Progress tracking
  const [completedLessons, setCompletedLessons] = useState([])
  const [progress, setProgress] = useState(0)
  const [completedCount, setCompletedCount] = useState(0)
  const [totalLessons, setTotalLessons] = useState(0)
  const [completingLesson, setCompletingLesson] = useState(false)

  // Final Quiz
  const [quizzes, setQuizzes] = useState([])
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizError, setQuizError] = useState('')

  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  // FETCH COURSE AND ENROLLMENT
  useEffect(() => {
    const fetchCourse = async () => {
      try {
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

        setCourse(data.course)
        setSelectedLessonIndex(0)

        if (user.role === 'student') {
          const enrollmentResponse = await fetch(
            `https://edvia-bis8.onrender.com/api/enrollments/check/${id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          )

          const enrollmentData = await enrollmentResponse.json()

          if (!enrollmentResponse.ok) {
            throw new Error(
              enrollmentData.message || 'Unable to check enrollment'
            )
          }

          setEnrolled(enrollmentData.enrolled)

          // Load saved progress if student is enrolled
          if (enrollmentData.enrolled) {
            const progressResponse = await fetch(
              `https://edvia-bis8.onrender.com/api/enrollments/progress/${id}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`
                }
              }
            )

            const progressData = await progressResponse.json()

            if (progressResponse.ok) {
              const savedLessons = Array.isArray(
                progressData.completedLessons
              )
                ? progressData.completedLessons
                : []

              setCompletedLessons(
                savedLessons.map(item =>
                  typeof item === 'string' ? item : item._id
                )
              )

              setProgress(progressData.progress || 0)
              setCompletedCount(progressData.completedCount || 0)
              setTotalLessons(progressData.totalLessons || 0)
            }
          }
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [id, navigate, token, user.role])

  // FETCH COURSE FINAL QUIZZES
  useEffect(() => {
    const fetchQuizzes = async () => {
      if (user.role !== 'student' || !enrolled) {
        setQuizzes([])
        return
      }

      try {
        setQuizLoading(true)
        setQuizError('')

        const response = await fetch(
          `https://edvia-bis8.onrender.com/api/quizzes/course/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load quizzes')
        }

        setQuizzes(
          Array.isArray(data) ? data : data.quizzes || []
        )
      } catch (err) {
        setQuizError(err.message)
      } finally {
        setQuizLoading(false)
      }
    }

    fetchQuizzes()
  }, [id, enrolled, token, user.role])

  // ENROLLMENT
  const handleEnrollment = async () => {
    try {
      setEnrolling(true)
      setMessage('')
      setError('')

      const response = await fetch(
        'https://edvia-bis8.onrender.com/api/enrollments',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ courseId: id })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Enrollment failed')
      }

      setEnrolled(true)
      setMessage('Successfully enrolled! You can now start learning.')

      setCompletedLessons([])
      setProgress(0)
      setCompletedCount(0)
      setTotalLessons(course?.lessons?.length || 0)
    } catch (err) {
      setError(err.message)
    } finally {
      setEnrolling(false)
    }
  }

  // MARK LESSON AS COMPLETED
  const handleCompleteLesson = async () => {
    if (!selectedLesson?._id) {
      setError('Lesson ID is missing')
      return
    }

    try {
      setCompletingLesson(true)
      setError('')
      setMessage('')

      const response = await fetch(
        'https://edvia-bis8.onrender.com/api/enrollments/complete-lesson',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            courseId: id,
            lessonId: selectedLesson._id
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to complete lesson')
      }

      setCompletedLessons(
        data.completedLessons.map(item =>
          typeof item === 'string' ? item : item._id
        )
      )

      setProgress(data.progress)
      setCompletedCount(data.completedCount)
      setTotalLessons(data.totalLessons)

      setMessage('Lesson completed successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setCompletingLesson(false)
    }
  }

  if (loading) return <p>Loading course...</p>
  if (error && !course) return <p className="course-error">{error}</p>
  if (!course) return <p>Course not found.</p>

  const lessons = course.lessons || []
  const canAccessLessons = user.role === 'instructor' || enrolled
  const selectedLesson = lessons[selectedLessonIndex]

  const isLessonCompleted = selectedLesson
    ? completedLessons.includes(selectedLesson._id)
    : false

  return (
    <div className="dashboard-container">

      {/* HEADER */}
      <header className="dashboard-header">
        <h1 onClick={() => navigate('/dashboard')}>EDVIA</h1>

        <button onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </header>

      <main className="dashboard-content">

        {/* COURSE INFORMATION */}
        <section className="course-details-card">

          {course.thumbnail && (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="course-details-image"
            />
          )}

          <h1>{course.title}</h1>
          <p>{course.description}</p>

          <p><strong>Category:</strong> {course.category}</p>
          <p><strong>Level:</strong> {course.level}</p>

          <p>
            <strong>Instructor:</strong>{' '}
            {course.instructor?.name || 'EDVIA Instructor'}
          </p>

          <p>
            <strong>Total Lessons:</strong> {lessons.length}
          </p>

          {message && (
            <p className="enrollment-success">{message}</p>
          )}

          {error && (
            <p className="course-error">{error}</p>
          )}

          {user.role === 'student' && (
            enrolled ? (
              <button disabled className="enrolled-button">
                Enrolled Successfully
              </button>
            ) : (
              <button
                onClick={handleEnrollment}
                disabled={enrolling}
              >
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )
          )}

          {user.role === 'instructor' && (
            <p>You are viewing this course as an instructor.</p>
          )}

        </section>

        {/* LEARNING CONTENT */}
        <section
          style={{
            marginTop: '30px',
            padding: '25px',
            background: '#ffffff',
            borderRadius: '12px'
          }}
        >

          <h2>Course Learning Content</h2>

          {!canAccessLessons && (
            <div>
              <p>
                Enroll in this course to access all lessons,
                videos and PDF materials.
              </p>
            </div>
          )}

          {canAccessLessons && lessons.length === 0 && (
            <p>No lessons have been added to this course yet.</p>
          )}

          {/* COURSE PROGRESS */}
          {user.role === 'student' && enrolled && lessons.length > 0 && (
            <div
              style={{
                marginTop: '20px',
                marginBottom: '25px',
                padding: '20px',
                background: '#f4f3ff',
                borderRadius: '12px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '10px'
                }}
              >
                <h3 style={{ margin: 0 }}>Your Learning Progress</h3>

                <strong style={{ color: '#6554c0', fontSize: '20px' }}>
                  {progress}%
                </strong>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '12px',
                  background: '#ddd9f7',
                  borderRadius: '20px',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    width: `${progress}%`,
                    height: '100%',
                    background: '#6554c0',
                    borderRadius: '20px',
                    transition: 'width 0.4s ease'
                  }}
                />
              </div>

              <p style={{ marginBottom: 0, color: '#555' }}>
                {completedCount} of {totalLessons} lessons completed
              </p>
            </div>
          )}

          {canAccessLessons && lessons.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 2fr) minmax(220px, 1fr)',
                gap: '25px',
                marginTop: '20px'
              }}
            >

              {/* SELECTED LESSON */}
              <div>

                <h3>{selectedLesson?.title}</h3>

                <p>{selectedLesson?.description}</p>

                {/* YOUTUBE VIDEO */}
                {selectedLesson?.videoUrl && (
                  <div style={{ marginTop: '20px' }}>

                    <h3>Lesson Video</h3>

                    {getYoutubeEmbedUrl(selectedLesson.videoUrl) ? (
                      <div
                        style={{
                          position: 'relative',
                          width: '100%',
                          paddingBottom: '56.25%',
                          height: 0,
                          overflow: 'hidden',
                          borderRadius: '10px'
                        }}
                      >
                        <iframe
                          src={getYoutubeEmbedUrl(selectedLesson.videoUrl)}
                          title={selectedLesson.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            border: 0
                          }}
                        />
                      </div>
                    ) : (
                      <a
                        href={selectedLesson.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open lesson video
                      </a>
                    )}

                  </div>
                )}

                {/* PDF MATERIAL */}
                {selectedLesson?.pdfUrl && (
                  <div style={{ marginTop: '25px' }}>

                    <h3>Study Materials</h3>

                    <a
                      href={selectedLesson.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View / Download PDF Material
                    </a>

                  </div>
                )}

                {!selectedLesson?.videoUrl &&
                  !selectedLesson?.pdfUrl && (
                    <p>No video or PDF material available for this lesson.</p>
                  )}

                {/* COMPLETE LESSON BUTTON */}
                {user.role === 'student' && enrolled && selectedLesson && (
                  <div style={{ marginTop: '25px' }}>

                    {isLessonCompleted ? (
                      <button
                        disabled
                        style={{
                          padding: '12px 20px',
                          background: '#15803d',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'default'
                        }}
                      >
                        ✓ Lesson Completed
                      </button>
                    ) : (
                      <button
                        onClick={handleCompleteLesson}
                        disabled={completingLesson}
                        style={{
                          padding: '12px 20px',
                          background: '#6554c0',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: completingLesson ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {completingLesson
                          ? 'Saving Progress...'
                          : 'Mark as Completed'}
                      </button>
                    )}

                  </div>
                )}

              </div>

              {/* LESSON LIST */}
              <aside
                style={{
                  padding: '15px',
                  background: '#f4f5fa',
                  borderRadius: '10px',
                  alignSelf: 'start'
                }}
              >

                <h3>Course Lessons</h3>

                {lessons.map((lesson, index) => {
                  const completed = completedLessons.includes(lesson._id)

                  return (
                    <button
                      key={lesson._id || index}
                      onClick={() => setSelectedLessonIndex(index)}
                      style={{
                        display: 'block',
                        width: '100%',
                        marginBottom: '10px',
                        padding: '12px',
                        textAlign: 'left',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        background:
                          selectedLessonIndex === index
                            ? '#dedbff'
                            : '#ffffff',
                        color: '#222'
                      }}
                    >
                      {completed ? '✓ ' : ''}
                      {index + 1}. {lesson.title}
                    </button>
                  )
                })}

              </aside>

            </div>
          )}

        </section>

        {/* FINAL COURSE QUIZ */}
        {user.role === 'student' && enrolled && (
          <section
            style={{
              marginTop: '30px',
              padding: '25px',
              background: '#ffffff',
              borderRadius: '12px'
            }}
          >
            <h2>Final Course Quiz</h2>

            <p>
              Test your knowledge and evaluate your understanding
              of this course.
            </p>

            {quizLoading && <p>Loading final quiz...</p>}

            {quizError && (
              <div>
                <p className="course-error">{quizError}</p>
                <button onClick={() => {
                  setEnrolled(false)
                  setEnrolled(true)
                }}>
                  Retry
                </button>
              </div>
            )}

            {!quizLoading && !quizError && quizzes.length === 0 && (
              <p>
                No final quiz is available for this course yet.
              </p>
            )}

            {!quizLoading && quizzes.map(quiz => (
              <div
                key={quiz._id}
                style={{
                  marginTop: '18px',
                  padding: '20px',
                  background: '#f4f3ff',
                  borderRadius: '10px'
                }}
              >
                <h3>{quiz.title}</h3>

                <p>{quiz.description}</p>

                <p>
                  <strong>Questions:</strong>{' '}
                  {quiz.questions?.length || 10}
                </p>

                <p>
                  <strong>Total Marks:</strong> {quiz.totalMarks}
                </p>

                <button
                  onClick={() => navigate(`/take-quiz/${quiz._id}`)}
                  style={{
                    padding: '12px 22px',
                    background: '#6554c0',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  Take Final Quiz
                </button>
              </div>
            ))}
          </section>
        )}

      </main>
    </div>
  )
}

export default CourseDetails

