
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'
import './AICourseGenerator.css'

function AICourseGenerator() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    topic: '',
    targetAudience: 'Beginners',
    level: 'Beginner',
    lessonCount: 10,
    questionCount: 10
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [result, setResult] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]:
        name === 'lessonCount' || name === 'questionCount'
          ? Number(value)
          : value
    }))
  }

  const handleGenerate = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')
    setResult(null)

    if (!form.topic.trim()) {
      setError('Please enter a course topic.')
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      setError('Your login session has expired. Please log in again.')
      return
    }

    setLoading(true)

    try {
      const controller = new AbortController()

      const timeoutId = setTimeout(() => {
        controller.abort()
      }, 600000)

      let response

      try {
        response = await fetch(
          'https://edvia-bis8.onrender.com/api/ai-courses/generate',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              topic: form.topic.trim(),
              targetAudience: form.targetAudience,
              level: form.level,
              lessonCount: 10,
              questionCount: 10
            }),
            signal: controller.signal
          }
        )
      } finally {
        clearTimeout(timeoutId)
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          'Course generation failed. Please try again.'
        )
      }

      const generatedCourse =
        data.course ||
        data.generatedCourse ||
        data.data?.course

      const generatedQuiz =
        data.quiz ||
        data.generatedQuiz ||
        data.data?.quiz

      if (!generatedCourse || !generatedQuiz) {
        throw new Error(
          'The server response does not contain the generated course and quiz.'
        )
      }

      setResult({
        course: generatedCourse,
        quiz: generatedQuiz
      })

      setSuccess(
        'Your AI-generated course and final assessment have been created successfully!'
      )
    } catch (err) {
      if (err.name === 'AbortError') {
        setError(
          'Generation took too long. Please check the backend terminal before trying again.'
        )
      } else {
        setError(err.message || 'Something went wrong.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="edvia-ai-page">
      <div className="edvia-ai-container">

        {/* HEADER */}
        <header className="edvia-ai-header">
          <div>
            <span className="edvia-ai-eyebrow">
              EDVIA INTELLIGENT LEARNING
            </span>

            <h1>
              AI Course <span>Generator</span>
            </h1>

            <p>
              Transform your ideas into structured learning experiences
              with AI-powered course creation.
            </p>
          </div>

          <button
            type="button"
            className="edvia-ai-back"
            onClick={() => navigate('/instructor-dashboard')}
            disabled={loading}
          >
            ← Back to Dashboard
          </button>
        </header>

        {/* GENERATOR FORM */}
        <section className="edvia-ai-generator-card">

          <div className="edvia-ai-card-heading">
            <div className="edvia-ai-heading-icon">
              ✦
            </div>

            <div>
              <span>CREATE WITH AI</span>
              <h2>Generate a New Course</h2>
              <p>
                Configure your course details and let AI build the learning content.
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerate}>

            <div className="edvia-ai-field">
              <label htmlFor="ai-topic">
                Course Topic <span>*</span>
              </label>

              <input
                id="ai-topic"
                type="text"
                name="topic"
                value={form.topic}
                onChange={handleChange}
                placeholder="Example: Python Programming"
                required
                disabled={loading}
              />

              <small>
                Enter the subject you want your course to cover.
              </small>
            </div>

            <div className="edvia-ai-form-grid">

              <div className="edvia-ai-field">
                <label htmlFor="ai-audience">
                  Target Audience
                </label>

                <select
                  id="ai-audience"
                  name="targetAudience"
                  value={form.targetAudience}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="Beginners">Beginners</option>
                  <option value="College Students">College Students</option>
                  <option value="Working Professionals">
                    Working Professionals
                  </option>
                  <option value="Advanced Learners">
                    Advanced Learners
                  </option>
                </select>
              </div>

              <div className="edvia-ai-field">
                <label htmlFor="ai-level">
                  Difficulty Level
                </label>

                <select
                  id="ai-level"
                  name="level"
                  value={form.level}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

            </div>

            {/* COURSE STRUCTURE */}
            <div className="edvia-ai-structure">
              <div className="edvia-ai-structure-heading">
                <h3>Course Structure</h3>
                <span>FIXED CONFIGURATION</span>
              </div>

              <div className="edvia-ai-structure-grid">

                <div className="edvia-ai-structure-item">
                  <div className="edvia-ai-structure-icon">
                    ▤
                  </div>

                  <div>
                    <span>Learning Lessons</span>
                    <strong>10 Lessons</strong>
                  </div>
                </div>

                <div className="edvia-ai-structure-item">
                  <div className="edvia-ai-structure-icon quiz">
                    ◈
                  </div>

                  <div>
                    <span>Final Assessment</span>
                    <strong>10 Questions</strong>
                  </div>
                </div>

              </div>
            </div>

            <button
              type="submit"
              className="edvia-ai-generate-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="edvia-ai-button-spinner"></span>
                  Generating Your Course...
                </>
              ) : (
                <>
                  ✦ Generate AI Course
                  <span>→</span>
                </>
              )}
            </button>

          </form>

          {loading && (
            <div className="edvia-ai-loading">
              <div className="edvia-ai-loading-line"></div>
              <h3>AI is building your course</h3>
              <p>
                Creating lessons, learning objectives and assessment questions.
                Please do not close this page.
              </p>
            </div>
          )}

          {error && (
            <div className="edvia-ai-alert error">
              <strong>Generation Failed</strong>
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="edvia-ai-alert success">
              <strong>Course Generated Successfully!</strong>
              <p>{success}</p>
            </div>
          )}

        </section>

        {/* GENERATED COURSE RESULT */}
        {result && (
          <section className="edvia-ai-result">

            <div className="edvia-ai-result-header">
              <span>AI GENERATED CONTENT</span>
              <h2>{result.course.title}</h2>
              <p>{result.course.description}</p>
            </div>

            <div className="edvia-ai-result-stats">
              <div>
                <span>Category</span>
                <strong>{result.course.category}</strong>
              </div>

              <div>
                <span>Difficulty</span>
                <strong>{result.course.level}</strong>
              </div>

              <div>
                <span>Duration</span>
                <strong>{result.course.estimatedDuration}</strong>
              </div>
            </div>

            <div className="edvia-ai-result-section">
              <h3>✦ Learning Objectives</h3>

              <ul>
                {(result.course.learningObjectives || []).map(
                  (objective, index) => (
                    <li key={index}>{objective}</li>
                  )
                )}
              </ul>
            </div>

            <div className="edvia-ai-result-section">
              <h3>
                Learning Lessons
                <span>{result.course.lessons?.length || 0}</span>
              </h3>

              {result.course.lessons?.map((lesson, index) => (
                <article className="edvia-ai-lesson" key={index}>
                  <div className="edvia-ai-lesson-number">
                    {String(index + 1).padStart(2, '0')}
                  </div>

                  <div>
                    <h4>{lesson.title}</h4>
                    <p>{lesson.description}</p>

                    {lesson.learningObjectives?.length > 0 && (
                      <ul>
                        {lesson.learningObjectives.map(
                          (objective, objectiveIndex) => (
                            <li key={objectiveIndex}>
                              {objective}
                            </li>
                          )
                        )}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className="edvia-ai-result-section">
              <h3>
                Final Assessment
                <span>{result.quiz.questions?.length || 0} Questions</span>
              </h3>

              {result.quiz.questions?.map((question, index) => (
                <article className="edvia-ai-question" key={index}>
                  <h4>
                    {index + 1}. {question.questionText}
                  </h4>

                  <ol type="A">
                    {question.options?.map((option, optionIndex) => (
                      <li key={optionIndex}>
                        {option}

                        {optionIndex === question.correctAnswer && (
                          <strong> — Correct Answer</strong>
                        )}
                      </li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="edvia-ai-return-btn"
              onClick={() => navigate('/instructor-dashboard')}
            >
              ← Return to Instructor Dashboard
            </button>

          </section>
        )}

      </div>
    </main>
  )
}

export default AICourseGenerator
