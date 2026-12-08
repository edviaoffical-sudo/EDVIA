
const mongoose = require('mongoose')

// Learning resources
const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['video', 'pdf', 'article', 'documentation', 'website'],
    default: 'website'
  },
  url: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  }
})

// Individual course lesson
const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  videoUrl: {
    type: String,
    default: ''
  },
  pdfUrl: {
    type: String,
    default: ''
  },
  resources: {
    type: [resourceSchema],
    default: []
  },
  learningObjectives: {
    type: [String],
    default: []
  },
  order: {
    type: Number,
    default: 1
  }
})

// Main course schema
const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    thumbnail: {
      type: String,
      default: ''
    },
    targetAudience: {
      type: String,
      default: ''
    },
    estimatedDuration: {
      type: String,
      default: ''
    },
    learningObjectives: {
      type: [String],
      default: []
    },

    // Admin-controlled course pricing
    courseType: {
      type: String,
      enum: ['free', 'paid'],
      default: 'free'
    },
    price: {
      type: Number,
      default: 0,
      min: 0
    },
    currency: {
      type: String,
      default: 'INR'
    },

    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published'
    },
    lessons: {
      type: [lessonSchema],
      default: []
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Course', courseSchema)
