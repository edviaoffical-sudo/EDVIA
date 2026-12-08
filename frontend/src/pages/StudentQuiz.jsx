
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../App.css'

function StudentQuiz() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  // FETCH QUIZ
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const token = localStorage.getItem('token')

        if (!token) {
          navigate('/login')
          return
        }

        const response = await fetch(
          `https://edvia-bis8.onrender.com/api/quizzes/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load quiz')
        }

        setQuiz(data)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchQuiz()
  }, [id, navigate])

  // SELECT ANSWER
  const handleAnswerChange = (questionId, optionIndex) => {
    setAnswers(previous => ({
      ...previous,
      [questionId]: optionIndex
    }))
  }

  // SUBMIT QUIZ
  const handleSubmit = async () => {
    if (!quiz) return

    const unanswered = quiz.questions.filter(
      question => answers[question._id] === undefined
    )

    if (unanswered.length > 0) {
      setError(`Please answer all ${quiz.questions.length} questions before submitting.`)
      return
    }

    const confirmSubmit = window.confirm(
      'Are you sure you want to submit your quiz?'
    )

    if (!confirmSubmit) return

    try {
      setSubmitting(true)
      setError('')

      const token = localStorage.getItem('token')

      const submittedAnswers = quiz.questions.map(question => ({
        questionId: question._id,
        selectedAnswer: answers[question._id]
      }))

      const response = await fetch(
        `https://edvia-bis8.onrender.com/api/quizzes/${id}/submit`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            answers: submittedAnswers
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Quiz submission failed')
      }

      setResult(data.result)

    } catch (error) {
      setError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-container">
        <p>Loading quiz...</p>
      </div>
    )
  }

  if (error && !quiz) {
    return (
      <div className="dashboard-container">
        <p className="course-error">{error}</p>
        <button onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  if (!quiz) return null

  // RESULT SCREEN
  if (result) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-content">
          <div className="dashboard-card">
            <h1>Quiz Completed!</h1>

            <h2>{quiz.title}</h2>

            <h1>
              {result.score} / {result.totalMarks}
            </h1>

            <h2>{result.percentage}%</h2>

            <p>
              {result.percentage >= 50
                ? 'Congratulations! You passed the assessment.'
                : 'Keep practising. You can improve your score!'}
            </p>

            <button onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">

        <div className="dashboard-header">
          <h1>EDVIA Final Assessment</h1>
          <button onClick={() => navigate('/dashboard')}>
            Exit Quiz
          </button>
        </div>

        <h2>{quiz.title}</h2>

        <p>{quiz.description}</p>

        <p>
          Total Questions: {quiz.questions.length}
        </p>

        <p>
          Total Marks: {quiz.totalMarks}
        </p>

        {error && (
          <p className="course-error">{error}</p>
        )}

        {/* QUESTIONS */}
        {quiz.questions.map((question, index) => (
          <div
            className="dashboard-card"
            key={question._id}
            style={{ marginBottom: '20px' }}
          >
            <h3>
              Question {index + 1}
            </h3>

            <p>
              {question.questionText}
            </p>

            <p>
              Marks: {question.marks}
            </p>

            {question.options.map((option, optionIndex) => (
              <label
                key={optionIndex}
                style={{
                  display: 'block',
                  padding: '10px',
                  margin: '8px 0',
                  cursor: 'pointer',
                  border: '1px solid #ddd',
                  borderRadius: '8px'
                }}
              >
                <input
                  type="radio"
                  name={question._id}
                  value={optionIndex}
                  checked={answers[question._id] === optionIndex}
                  onChange={() =>
                    handleAnswerChange(question._id, optionIndex)
                  }
                  disabled={submitting}
                />

                {' '}
                {option}
              </label>
            ))}
          </div>
        ))}

        <button
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit Final Quiz'}
        </button>

      </div>
    </div>
  )
}

export default StudentQuiz
