
const mongoose = require('mongoose')

const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },

  enrolledAt: {
    type: Date,
    default: Date.now
  },

  completedLessons: [{
    type: mongoose.Schema.Types.ObjectId
  }],

  // Payment information
  paymentStatus: {
    type: String,
    enum: ['free', 'pending', 'paid'],
    default: 'free'
  },

  paymentId: {
    type: String,
    default: ''
  },

  paymentOrderId: {
    type: String,
    default: ''
  },

  amountPaid: {
    type: Number,
    default: 0,
    min: 0
  },

  currency: {
    type: String,
    default: 'INR'
  }

}, { timestamps: true })

enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true }
)

const Enrollment = mongoose.model('Enrollment', enrollmentSchema)

module.exports = Enrollment
