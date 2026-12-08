
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'
import './Certificates.css'

function Certificates() {
  const navigate = useNavigate()

  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const [certificates, setCertificates] = useState([])
  const [courses, setCourses] = useState([])
  const [eligibility, setEligibility] = useState({})
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState('')
  const [selectedCertificate, setSelectedCertificate] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    loadCertificateData()
  }, [])

  const loadCertificateData = async () => {
    try {
      setLoading(true)
      setError('')

      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [certificateResponse, courseResponse] = await Promise.all([
        fetch('https://edvia-bis8.onrender.com/api/certificates/my-certificates', {
          headers
        }),
        fetch('https://edvia-bis8.onrender.com/api/enrollments/my-courses', {
          headers
        })
      ])

      const certificateData = await certificateResponse.json()
      const courseData = await courseResponse.json()

      if (!certificateResponse.ok) {
        throw new Error(
          certificateData.message || 'Unable to load certificates'
        )
      }

      if (!courseResponse.ok) {
        throw new Error(
          courseData.message || 'Unable to load enrolled courses'
        )
      }

      const earnedCertificates = certificateData.certificates || []

      const enrolledCourses = Array.isArray(courseData)
        ? courseData
        : courseData.enrollments || courseData.courses || []

      setCertificates(earnedCertificates)
      setCourses(enrolledCourses)

      const eligibilityResults = {}

      await Promise.all(
        enrolledCourses.map(async (enrollment) => {
          const course = enrollment.course || enrollment
          const courseId = course._id

          if (!courseId) return

          try {
            const response = await fetch(
              `https://edvia-bis8.onrender.com/api/certificates/eligibility/${courseId}`,
              { headers }
            )

            const data = await response.json()

            eligibilityResults[courseId] = {
              ...data,
              eligible: response.ok && data.eligible === true
            }
          } catch {
            eligibilityResults[courseId] = {
              eligible: false,
              message: 'Could not check certificate eligibility.'
            }
          }
        })
      )

      setEligibility(eligibilityResults)
    } catch (error) {
      setError(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const generateCertificate = async (courseId) => {
    try {
      setGenerating(courseId)
      setError('')

      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/certificates/generate/${courseId}`,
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
        throw new Error(data.message || 'Certificate generation failed.')
      }

      await loadCertificateData()

      const certificate = data.certificate || data
      setSelectedCertificate(certificate)
    } catch (error) {
      setError(error.message)
    } finally {
      setGenerating('')
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const getCourseId = (enrollment) => {
    const course = enrollment.course || enrollment
    return course._id
  }

  const getCourseTitle = (enrollment) => {
    const course = enrollment.course || enrollment
    return course.title || 'Untitled Course'
  }

  const getStudentName = (certificate) => {
    return (
      certificate.student?.name ||
      certificate.studentName ||
      user.name ||
      user.username ||
      'Student'
    )
  }

  const getCertificateCourse = (certificate) => {
    return (
      certificate.course?.title ||
      certificate.courseTitle ||
      'Course'
    )
  }

  const getInstructorName = (certificate) => {
    return (
      certificate.instructor?.name ||
      certificate.instructorName ||
      'EDVIA Instructor'
    )
  }

  const getCertificateId = (certificate) => {
    return certificate.certificateId || 'EDVIA'
  }

  if (loading) {
    return (
      <main className="certificate-page">
        <div className="certificate-loading">
          <div className="certificate-spinner"></div>
          <p>Preparing your achievements...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="certificate-page">
      <div className="certificate-container">

        {/* PAGE HEADER */}
        <header className="certificate-header no-print">
          <div>
            <span className="certificate-eyebrow">
              THE EDVIA ACHIEVEMENT COLLECTION
            </span>

            <h1>My Certificates</h1>

            <p>
              Every achievement represents your dedication, growth and progress.
            </p>
          </div>

          <button
            className="certificate-back-button"
            onClick={() => navigate('/dashboard')}
          >
            <span>←</span> Back to Dashboard
          </button>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="certificate-error no-print">
            {error}
          </div>
        )}

        {/* SELECTED CERTIFICATE */}
        {selectedCertificate && (
          <section className="certificate-preview-section">

            <div className="certificate-preview-heading no-print">
              <div>
                <span className="certificate-eyebrow">
                  A MOMENT WORTH CELEBRATING
                </span>

                <h2>Your Certificate</h2>

                <p>
                  Your learning achievement, beautifully recognised.
                </p>
              </div>
            </div>

            <div className="certificate-paper">
              <div className="certificate-inner-border">

                <span className="certificate-corner certificate-corner-tl"></span>
                <span className="certificate-corner certificate-corner-tr"></span>
                <span className="certificate-corner certificate-corner-bl"></span>
                <span className="certificate-corner certificate-corner-br"></span>

                <div className="certificate-brand">
                  EDVIA
                </div>

                <p className="certificate-tagline">
                  LEARN · PRACTICE · GROW
                </p>

                <div className="certificate-ornament">
                  <span></span>
                  <i>✦</i>
                  <span></span>
                </div>

                <p className="certificate-document-label">
                  CERTIFICATE OF
                </p>

                <h2 className="certificate-main-title">
                  Completion
                </h2>

                <p className="certificate-presented">
                  This certificate is proudly presented to
                </p>

                <div className="certificate-student-name">
                  {getStudentName(selectedCertificate)}
                </div>

                <div className="certificate-name-underline"></div>

                <p className="certificate-completion-text">
                  In recognition of successfully completing the course
                </p>

                <div className="certificate-course-name">
                  {getCertificateCourse(selectedCertificate)}
                </div>

                <p className="certificate-description">
                  Demonstrating dedication, commitment and a passion for
                  continuous learning and personal growth.
                </p>

                <div className="certificate-seal">
                  <div className="certificate-seal-inner">
                    <span className="certificate-seal-star">★</span>
                    <strong>EDVIA</strong>
                    <span className="certificate-seal-text">
                      VERIFIED
                    </span>
                    <span className="certificate-seal-year">
                      ACHIEVEMENT
                    </span>
                  </div>
                </div>

                <div className="certificate-signature-row">
                  <div className="certificate-signature">
                    <div className="certificate-signature-line">
                      {getInstructorName(selectedCertificate)}
                    </div>
                    <span>COURSE INSTRUCTOR</span>
                  </div>

                  <div className="certificate-signature">
                    <div className="certificate-signature-line">
                      EDVIA
                    </div>
                    <span>LEARNING PLATFORM</span>
                  </div>
                </div>

                <div className="certificate-meta">
                  <div>
                    <strong>DATE OF ISSUE</strong>
                    <p>
                      {formatDate(
                        selectedCertificate.issuedAt ||
                        selectedCertificate.createdAt
                      )}
                    </p>
                  </div>

                  <div>
                    <strong>CERTIFICATE ID</strong>
                    <p>{getCertificateId(selectedCertificate)}</p>
                  </div>
                </div>

                <div className="certificate-bottom-label">
                  EDVIA · RECOGNISING YOUR JOURNEY
                </div>

              </div>
            </div>

            <div className="certificate-actions no-print">
              <button
                className="certificate-primary-button"
                onClick={() => window.print()}
              >
                <span>↓</span> Print / Save as PDF
              </button>

              <button
                className="certificate-secondary-button"
                onClick={() => setSelectedCertificate(null)}
              >
                Close Preview
              </button>
            </div>

          </section>
        )}

        {/* EARNED CERTIFICATES */}
        <section className="certificate-section no-print">

          <div className="certificate-section-heading">
            <div>
              <span className="certificate-eyebrow">
                YOUR MILESTONES
              </span>

              <h2>Earned Certificates</h2>

              <p>
                Your completed courses and recognised achievements.
              </p>
            </div>

            <div className="certificate-count">
              <strong>{certificates.length}</strong>
              <span>Earned</span>
            </div>
          </div>

          {certificates.length === 0 ? (
            <div className="certificate-empty-state">
              <div className="certificate-empty-icon">✦</div>

              <h3>Your First Achievement Awaits</h3>

              <p>
                Complete a course and pass its final quiz to earn your
                first EDVIA certificate.
              </p>
            </div>
          ) : (
            <div className="certificate-card-grid">
              {certificates.map((certificate) => (
                <article
                  className="certificate-course-card"
                  key={certificate._id}
                >
                  <div className="certificate-card-top">
                    <div className="certificate-card-icon">✦</div>
                    <span className="certificate-earned-label">
                      COMPLETED
                    </span>
                  </div>

                  <div className="certificate-card-content">
                    <span className="certificate-card-label">
                      CERTIFICATE OF COMPLETION
                    </span>

                    <h3>
                      {certificate.course?.title || 'Course Certificate'}
                    </h3>

                    <p>
                      <span>Certificate ID</span>
                      {certificate.certificateId || 'EDVIA'}
                    </p>

                    <p>
                      <span>Issued on</span>
                      {formatDate(certificate.issuedAt)}
                    </p>
                  </div>

                  <button
                    className="certificate-primary-button"
                    onClick={() => setSelectedCertificate(certificate)}
                  >
                    View Certificate <span>→</span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* COURSE ELIGIBILITY */}
        <section className="certificate-section no-print">

          <div className="certificate-section-heading">
            <div>
              <span className="certificate-eyebrow">
                YOUR NEXT MILESTONE
              </span>

              <h2>Course Eligibility</h2>

              <p>
                Keep learning. Your next achievement is within reach.
              </p>
            </div>
          </div>

          {courses.length === 0 ? (
            <div className="certificate-empty-state">
              <div className="certificate-empty-icon">◇</div>

              <h3>No Enrolled Courses</h3>

              <p>
                Enrol in a course to begin your learning journey and work
                towards your next certificate.
              </p>
            </div>
          ) : (
            <div className="certificate-card-grid">

              {courses.map((enrollment) => {
                const courseId = getCourseId(enrollment)
                const result = eligibility[courseId] || {}

                const alreadyEarned = certificates.some(
                  (certificate) =>
                    String(
                      certificate.course?._id || certificate.course
                    ) === String(courseId)
                )

                return (
                  <article
                    className="certificate-course-card"
                    key={courseId}
                  >
                    <div className="certificate-card-top">
                      <div className="certificate-card-icon">◇</div>

                      <span className="certificate-enrolled-label">
                        IN PROGRESS
                      </span>
                    </div>

                    <div className="certificate-card-content">
                      <span className="certificate-card-label">
                        ENROLLED COURSE
                      </span>

                      <h3>{getCourseTitle(enrollment)}</h3>

                      {alreadyEarned ? (
                        <div className="certificate-eligibility-earned">
                          <strong>✓ Achievement unlocked</strong>
                          <p>You have already earned this certificate.</p>
                        </div>
                      ) : result.eligible ? (
                        <div className="certificate-eligibility-ready">
                          <strong>You're eligible!</strong>
                          <p>
                            You have completed the requirements. Generate
                            your certificate now.
                          </p>
                        </div>
                      ) : (
                        <p className="certificate-message">
                          {result.message ||
                            'Complete all course lessons and pass the final quiz to become eligible.'}
                        </p>
                      )}
                    </div>

                    {!alreadyEarned && result.eligible && (
                      <button
                        className="certificate-primary-button"
                        disabled={generating === courseId}
                        onClick={() => generateCertificate(courseId)}
                      >
                        {generating === courseId
                          ? 'Generating...'
                          : 'Generate Certificate →'}
                      </button>
                    )}

                    {!alreadyEarned && !result.eligible && (
                      <div className="certificate-eligibility-pending">
                        Requirements pending
                      </div>
                    )}
                  </article>
                )
              })}

            </div>
          )}
        </section>

        {/* BOTTOM NAVIGATION */}
        <div className="certificate-footer-action no-print">
          <button
            className="certificate-secondary-button"
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </button>
        </div>

      </div>
    </main>
  )
}

export default Certificates
