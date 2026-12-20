
const express = require('express')
const mongoose = require('mongoose')
const Course = require('../models/Course')
const Enrollment = require('../models/Enrollment')

const {
  authMiddleware,
  instructorOnly
} = require('../middleware/authMiddleware')

const router = express.Router()

// CREATE COURSE - INSTRUCTOR
// All newly created courses start as free.
// Only admin can change pricing.
router.post('/', authMiddleware, instructorOnly, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      level,
      thumbnail
    } = req.body

    if (!title || !description || !category) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      })
    }

    const newCourse = await Course.create({
      title,
      description,
      category,
      level: level || 'Beginner',
      thumbnail: thumbnail || '',
      instructor: req.user.id,
      courseType: 'free',
      price: 0,
      currency: 'INR'
    })

    res.status(201).json({
      message: 'Course created successfully',
      course: newCourse
    })
  } catch (error) {
    console.error('Course creation error:', error.message)
    res.status(500).json({
      message: 'Failed to create course'
    })
  }
})

// GET ALL COURSES - PUBLIC ACCESS
// Visitors can browse courses without logging in.
// Lesson content is not exposed in the public catalogue.
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find()
      .select('-lessons')
      .populate('instructor', 'name')
      .sort({ createdAt: -1 })

    res.status(200).json({
      message: 'Courses fetched successfully',
      totalCourses: courses.length,
      courses
    })
  } catch (error) {
    console.error('Browse courses error:', error.message)
    res.status(500).json({
      message: 'Failed to fetch courses'
    })
  }
})

// GET INSTRUCTOR'S COURSES
router.get('/my-courses', authMiddleware, instructorOnly, async (req, res) => {
  try {
    const courses = await Course.find({
      instructor: req.user.id
    }).sort({ createdAt: -1 })

    res.status(200).json({
      message: 'Courses fetched successfully',
      courses
    })
  } catch (error) {
    console.error('Fetch courses error:', error.message)
    res.status(500).json({
      message: 'Failed to fetch courses'
    })
  }
})

// ADD LESSON TO COURSE
router.post('/:id/lessons', authMiddleware, instructorOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid course ID'
      })
    }

    const {
      title,
      description,
      videoUrl,
      pdfUrl,
      resources,
      learningObjectives
    } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: 'Lesson title is required'
      })
    }

    const course = await Course.findOne({
      _id: req.params.id,
      instructor: req.user.id
    })

    if (!course) {
      return res.status(404).json({
        message: 'Course not found or access denied'
      })
    }

    const lesson = {
      title: title.trim(),
      description: description || '',
      videoUrl: videoUrl || '',
      pdfUrl: pdfUrl || '',
      resources: Array.isArray(resources) ? resources : [],
      learningObjectives: Array.isArray(learningObjectives)
        ? learningObjectives
        : [],
      order: course.lessons.length + 1
    }

    course.lessons.push(lesson)
    await course.save()

    res.status(201).json({
      message: 'Lesson added successfully',
      lesson: course.lessons[course.lessons.length - 1]
    })
  } catch (error) {
    console.error('Add lesson error:', error.message)
    res.status(500).json({
      message: 'Failed to add lesson'
    })
  }
})

// UPDATE COURSE - INSTRUCTOR
// Pricing fields cannot be modified here.
router.put('/:id', authMiddleware, instructorOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid course ID'
      })
    }

    const {
      title,
      description,
      category,
      level,
      thumbnail
    } = req.body

    const course = await Course.findOne({
      _id: req.params.id,
      instructor: req.user.id
    })

    if (!course) {
      return res.status(404).json({
        message: 'Course not found or access denied'
      })
    }

    if (title !== undefined) course.title = title
    if (description !== undefined) course.description = description
    if (category !== undefined) course.category = category
    if (level !== undefined) course.level = level
    if (thumbnail !== undefined) course.thumbnail = thumbnail

    await course.save()

    res.status(200).json({
      message: 'Course updated successfully',
      course
    })
  } catch (error) {
    console.error('Course update error:', error.message)
    res.status(500).json({
      message: 'Failed to update course'
    })
  }
})

// DELETE COURSE
router.delete('/:id', authMiddleware, instructorOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid course ID'
      })
    }

    const deletedCourse = await Course.findOneAndDelete({
      _id: req.params.id,
      instructor: req.user.id
    })

    if (!deletedCourse) {
      return res.status(404).json({
        message: 'Course not found or access denied'
      })
    }

    res.status(200).json({
      message: 'Course deleted successfully'
    })
  } catch (error) {
    console.error('Course deletion error:', error.message)
    res.status(500).json({
      message: 'Failed to delete course'
    })
  }
})

// GET SINGLE COURSE BY ID
// Premium lesson content is protected.
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid course ID'
      })
    }

    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name')

    if (!course) {
      return res.status(404).json({
        message: 'Course not found'
      })
    }

    // Admin can access all course content.
    if (req.user.role === 'admin') {
      return res.status(200).json({
        message: 'Course fetched successfully',
        course
      })
    }

    // Instructor can access their own course content.
    if (
      req.user.role === 'instructor' &&
      course.instructor._id.toString() === req.user.id
    ) {
      return res.status(200).json({
        message: 'Course fetched successfully',
        course
      })
    }

    // Students must be enrolled to access premium lessons.
    if (req.user.role === 'student') {
      const enrollment = await Enrollment.findOne({
        student: req.user.id,
        course: course._id
      })

      if (course.courseType === 'paid' && !enrollment) {
        const previewCourse = course.toObject()
        previewCourse.lessons = []

        return res.status(200).json({
          message: 'Premium course. Payment required to access lessons.',
          requiresPayment: true,
          price: course.price,
          currency: course.currency,
          course: previewCourse
        })
      }

      return res.status(200).json({
        message: 'Course fetched successfully',
        course
      })
    }

    return res.status(403).json({
      message: 'You are not authorized to access this course'
    })

  } catch (error) {
    console.error('Fetch single course error:', error.message)

    res.status(500).json({
      message: 'Failed to fetch course'
    })
  }
})

module.exports = router



// UPDATE INDIVIDUAL LESSON - INSTRUCTOR
router.put(
  '/:id/lessons/:lessonId',
  authMiddleware,
  instructorOnly,
  async (req, res) => {
    try {
      const { id, lessonId } = req.params

      if (
        !mongoose.Types.ObjectId.isValid(id) ||
        !mongoose.Types.ObjectId.isValid(lessonId)
      ) {
        return res.status(400).json({
          message: 'Invalid course or lesson ID'
        })
      }

      const course = await Course.findOne({
        _id: id,
        instructor: req.user.id
      })

      if (!course) {
        return res.status(404).json({
          message: 'Course not found or access denied'
        })
      }

      const lesson = course.lessons.id(lessonId)

      if (!lesson) {
        return res.status(404).json({
          message: 'Lesson not found'
        })
      }

      const {
        title,
        description,
        videoUrl,
        pdfUrl,
        resources,
        learningObjectives
      } = req.body

      if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
          return res.status(400).json({
            message: 'Lesson title is required'
          })
        }
        lesson.title = title.trim()
      }

      if (description !== undefined) lesson.description = description
      if (videoUrl !== undefined) lesson.videoUrl = videoUrl
      if (pdfUrl !== undefined) lesson.pdfUrl = pdfUrl

      if (resources !== undefined) {
        if (!Array.isArray(resources)) {
          return res.status(400).json({
            message: 'Resources must be an array'
          })
        }
        lesson.resources = resources
      }

      if (learningObjectives !== undefined) {
        if (!Array.isArray(learningObjectives)) {
          return res.status(400).json({
            message: 'Learning objectives must be an array'
          })
        }
        lesson.learningObjectives = learningObjectives
      }

      await course.save()

      res.status(200).json({
        message: 'Lesson updated successfully',
        lesson
      })
    } catch (error) {
      console.error('Lesson update error:', error.message)
      res.status(500).json({
        message: 'Failed to update lesson'
      })
    }
  }
)
