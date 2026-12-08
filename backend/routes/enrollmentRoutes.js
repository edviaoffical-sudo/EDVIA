
const express = require('express')
const mongoose = require('mongoose')

const Enrollment = require('../models/Enrollment')
const Course = require('../models/Course')

const { authMiddleware } = require('../middleware/authMiddleware')

const router = express.Router()

// STUDENT-ONLY MIDDLEWARE
const studentOnly = (req, res, next) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      message: 'Only students can access this feature'
    })
  }

  next()
}

// CALCULATE COURSE PROGRESS
const calculateProgress = (enrollment, course) => {
  const totalLessons = course.lessons?.length || 0
  const completedCount = enrollment.completedLessons?.length || 0

  const progress = totalLessons > 0
    ? Math.round((completedCount / totalLessons) * 100)
    : 0

  return {
    totalLessons,
    completedCount,
    progress
  }
}

// 1. ENROLL IN A COURSE
// POST /api/enrollments
// Supports free and premium courses through simulated checkout.
// No real payment is processed.
router.post('/', authMiddleware, studentOnly, async (req, res) => {
  try {
    const { courseId } = req.body

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        message: 'Invalid course ID'
      })
    }

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        message: 'Course not found'
      })
    }

    // CHECK EXISTING ENROLLMENT
    const existingEnrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId
    })

    if (existingEnrollment) {
      return res.status(400).json({
        message: 'You are already enrolled in this course'
      })
    }

    // CREATE ENROLLMENT
    // No actual payment or transaction takes place.
    const enrollment = await Enrollment.create({
      student: req.user.id,
      course: courseId
    })

    return res.status(201).json({
      message: 'Enrolled successfully',
      paymentStatus: 'not_processed',
      amountCharged: 0,
      enrollment
    })

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'You are already enrolled in this course'
      })
    }

    console.error('Enrollment error:', error)

    return res.status(500).json({
      message: 'Enrollment failed',
      error: error.message
    })
  }
})

// 2. GET STUDENT'S ENROLLED COURSES
// GET /api/enrollments/my-courses
router.get('/my-courses', authMiddleware, studentOnly, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user.id
    })
      .populate({
        path: 'course',
        populate: {
          path: 'instructor',
          select: 'name'
        }
      })
      .sort({ enrolledAt: -1 })

    const result = enrollments.map(enrollment => {
      const data = enrollment.toObject()

      if (data.course) {
        return {
          ...data,
          ...calculateProgress(enrollment, data.course)
        }
      }

      return data
    })

    return res.status(200).json(result)

  } catch (error) {
    console.error('My courses error:', error)

    return res.status(500).json({
      message: 'Failed to fetch enrolled courses',
      error: error.message
    })
  }
})

// 3. CHECK ENROLLMENT STATUS
// GET /api/enrollments/check/:courseId
router.get('/check/:courseId', authMiddleware, studentOnly, async (req, res) => {
  try {
    const { courseId } = req.params

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        message: 'Invalid course ID'
      })
    }

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        message: 'Course not found'
      })
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId
    })

    return res.status(200).json({
      enrolled: !!enrollment,
      courseType: course.courseType,
      requiresPayment: false,
      paymentStatus: enrollment ? 'not_processed' : 'pending_simulation',
      price: course.price,
      currency: course.currency
    })

  } catch (error) {
    console.error('Enrollment check error:', error)

    return res.status(500).json({
      message: 'Failed to check enrollment',
      error: error.message
    })
  }
})

// 4. MARK A LESSON AS COMPLETED
// POST /api/enrollments/complete-lesson
router.post('/complete-lesson', authMiddleware, studentOnly, async (req, res) => {
  try {
    const { courseId, lessonId } = req.body

    if (
      !mongoose.isValidObjectId(courseId) ||
      !mongoose.isValidObjectId(lessonId)
    ) {
      return res.status(400).json({
        message: 'Invalid course ID or lesson ID'
      })
    }

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        message: 'Course not found'
      })
    }

    const lessonExists = course.lessons?.some(
      lesson => lesson._id.toString() === lessonId
    )

    if (!lessonExists) {
      return res.status(404).json({
        message: 'Lesson not found in this course'
      })
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId
    })

    if (!enrollment) {
      return res.status(403).json({
        message: 'You must enroll in this course first'
      })
    }

    enrollment.completedLessons.addToSet(
      new mongoose.Types.ObjectId(lessonId)
    )

    await enrollment.save()

    const progressData = calculateProgress(enrollment, course)

    return res.status(200).json({
      message: 'Lesson marked as completed',
      ...progressData,
      completedLessons: enrollment.completedLessons
    })

  } catch (error) {
    console.error('Complete lesson error:', error)

    return res.status(500).json({
      message: 'Failed to update lesson progress',
      error: error.message
    })
  }
})

// 5. GET PROGRESS FOR A COURSE
// GET /api/enrollments/progress/:courseId
router.get('/progress/:courseId', authMiddleware, studentOnly, async (req, res) => {
  try {
    const { courseId } = req.params

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        message: 'Invalid course ID'
      })
    }

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        message: 'Course not found'
      })
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId
    })

    if (!enrollment) {
      return res.status(403).json({
        message: 'You are not enrolled in this course'
      })
    }

    const progressData = calculateProgress(enrollment, course)

    return res.status(200).json({
      courseId: course._id,
      courseTitle: course.title,
      ...progressData,
      completedLessons: enrollment.completedLessons
    })

  } catch (error) {
    console.error('Progress error:', error)

    return res.status(500).json({
      message: 'Failed to fetch course progress',
      error: error.message
    })
  }
})

module.exports = router
