
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import '../App.css'

function CreateQuiz() {
  const navigate = useNavigate()
  const { courseId } = useParams()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState([
    {
      questionText: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      marks: 1
    }
  ])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const updateQuestion = (index, field, value) => {
    setQuestions(previous =>
      previous.map((question, i) =>
        i === index
          ? { ...question, [field]: value }
          : question
      )
    )
  }

  const updateOption = (questionIndex, optionIndex, value) => {
    setQuestions(previous =>
      previous.map((question, i) => {
        if (i !== questionIndex) return question

        const updatedOptions = [...question.options]
        updatedOptions[optionIndex] = value

        return {
          ...question,
          options: updatedOptions
        }
      })
    )
  }

  const addQuestion = () => {
    setQuestions(previous => [
      ...previous,
      {
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        marks: 1
      }
    ])
  }

  const removeQuestion = index => {
    if (questions.length === 1) {
      setError('A quiz must contain at least one question.')
      return
    }

    setQuestions(previous =>
      previous.filter((_, i) => i !== index)
    )
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!title.trim()) {
      setError('Please enter a quiz title.')
      return
    }

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i]

      if (!question.questionText.trim()) {
        setError(`Please enter question ${i + 1}.`)
        return
      }

      if (question.options.some(option => !option.trim())) {
        setError(`Please fill all four options in question ${i + 1}.`)
        return
      }

      if (!Number.isInteger(Number(question.marks)) || Number(question.marks) < 1) {
        setError(`Enter valid marks for question ${i + 1}.`)
        return
      }
    }

    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      const response = await fetch('https://edvia-bis8.onrender.com/api/quizzes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          courseId,
          questions: questions.map(question => ({
            ...question,
            marks: Number(question.marks),
            correctAnswer: Number(question.correctAnswer)
          }))
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create quiz.')
      }

      setSuccess('Quiz created successfully! It is currently unpublished.')

      setTimeout(() => {
        navigate('/instructor-dashboard')
      }, 1200)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>EDVIA</h1>
        <button onClick={() => navigate('/instructor-dashboard')}>
          Back to Dashboard
        </button>
      </header>

      <main className="dashboard-content">
        <h1>Create Quiz</h1>
        <p>Add questions and answer options for your students.</p>

        {error && <p className="course-error">{error}</p>}
        {success && <p>{success}</p>}

        <form onSubmit={handleSubmit} className="course-form">
          <label>Quiz Title</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Example: Python Fundamentals Quiz"
            required
          />

          <label>Quiz Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Enter quiz instructions or description"
            rows="3"
          />

          <h2>Questions ({questions.length})</h2>

          {questions.map((question, index) => (
            <section
              key={index}
              className="instructor-course-card"
              style={{ padding: '20px', marginBottom: '20px' }}
            >
              <h3>Question {index + 1}</h3>

              <label>Question</label>
              <textarea
                value={question.questionText}
                onChange={e =>
                  updateQuestion(index, 'questionText', e.target.value)
                }
                placeholder="Enter your question"
                rows="2"
                required
              />

              <h4>Answer Options</h4>

              {question.options.map((option, optionIndex) => (
                <div key={optionIndex} style={{ marginBottom: '12px' }}>
                  <label>Option {optionIndex + 1}</label>
                  <input
                    type="text"
                    value={option}
                    onChange={e =>
                      updateOption(index, optionIndex, e.target.value)
                    }
                    placeholder={`Enter option ${optionIndex + 1}`}
                    required
                  />
                </div>
              ))}

              <label>Correct Answer</label>
              <select
                value={question.correctAnswer}
                onChange={e =>
                  updateQuestion(index, 'correctAnswer', Number(e.target.value))
                }
              >
                {question.options.map((option, optionIndex) => (
                  <option key={optionIndex} value={optionIndex}>
                    Option {optionIndex + 1}
                  </option>
                ))}
              </select>

              <label>Marks</label>
              <input
                type="number"
                min="1"
                value={question.marks}
                onChange={e =>
                  updateQuestion(index, 'marks', e.target.value)
                }
                required
              />

              <button
                type="button"
                onClick={() => removeQuestion(index)}
                style={{ marginTop: '12px' }}
              >
                Remove Question
              </button>
            </section>
          ))}

          <button type="button" onClick={addQuestion}>
            + Add Another Question
          </button>

          <button type="submit" disabled={loading}>
            {loading ? 'Creating Quiz...' : 'Create Quiz'}
          </button>
        </form>
      </main>
    </div>
  )
}

export default CreateQuiz
