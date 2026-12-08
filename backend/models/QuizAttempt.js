
const mongoose = require('mongoose')

const answerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  selectedAnswer: {
    type: Number,
    required: true,
    min: 0
  }
})

const quizAttemptSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },

  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },

  answers: {
    type: [answerSchema],
    default: []
  },

  score: {
    type: Number,
    default: 0
  },

  totalMarks: {
    type: Number,
    required: true
  },

  percentage: {
    type: Number,
    default: 0
  },

  submittedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true })

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema)
