
const mongoose = require('mongoose')

const assignmentSubmissionSchema = new mongoose.Schema({
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },

  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },

  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  answerText: {
    type: String,
    trim: true,
    default: ''
  },

  submissionUrl: {
    type: String,
    trim: true,
    default: ''
  },

  status: {
    type: String,
    enum: ['Submitted', 'Graded'],
    default: 'Submitted'
  },

  marksAwarded: {
    type: Number,
    default: null,
    min: 0
  },

  feedback: {
    type: String,
    trim: true,
    default: ''
  },

  submittedAt: {
    type: Date,
    default: Date.now
  },

  gradedAt: {
    type: Date,
    default: null
  }

}, { timestamps: true })

assignmentSubmissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true }
)

module.exports = mongoose.model(
  'AssignmentSubmission',
  assignmentSubmissionSchema
)
