
const express = require('express')
const mongoose = require('mongoose')

const Assignment = require('../models/Assignment')
const Course = require('../models/Course')
const Enrollment = require('../models/Enrollment')

const {
  authMiddleware,
  instructorOnly
} = require('../middleware/authMiddleware')

const router = express.Router()

// CREATE ASSIGNMENT - INSTRUCTOR
router.post('/', authMiddleware, instructorOnly, async (req, res) => {
  try {
    const {
      title,
      description,
      courseId,
      dueDate,
      maxMarks
    } = req.body

    if (!title || !description || !courseId || !dueDate || maxMarks === undefined) {
      return res.status(400).json({
        message: 'Please provide all assignment details.'
      })
    }

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        message: 'Invalid course ID.'
      })
    }

    if (!Number.isFinite(Number(maxMarks)) || Number(maxMarks) < 1) {
      return res.status(400).json({
        message: 'Maximum marks must be at least 1.'
      })
    }

    const parsedDueDate = new Date(dueDate)

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        message: 'Please provide a valid due date.'
      })
    }

    const course = await Course.findOne({
      _id: courseId,
      instructor: req.user.id
    })

    if (!course) {
      return res.status(404).json({
        message: 'Course not found or you are not its instructor.'
      })
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description.trim(),
      course: courseId,
      instructor: req.user.id,
      dueDate: parsedDueDate,
      maxMarks: Number(maxMarks)
    })

    return res.status(201).json({
      message: 'Assignment created successfully.',
      assignment
    })
  } catch (error) {
    console.error('Create assignment error:', error)
    return res.status(500).json({
      message: 'Server error while creating assignment.'
    })
  }
})

// GET ASSIGNMENTS FOR A COURSE
router.get('/course/:courseId', authMiddleware, async (req, res) => {
  try {
    const { courseId } = req.params

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        message: 'Invalid course ID.'
      })
    }

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        message: 'Course not found.'
      })
    }

    const isCourseInstructor =
      course.instructor.toString() === req.user.id

    if (!isCourseInstructor) {
      const enrollment = await Enrollment.findOne({
        student: req.user.id,
        course: courseId
      })

      if (!enrollment) {
        return res.status(403).json({
          message: 'You must enroll in this course to view assignments.'
        })
      }
    }

    const assignments = await Assignment.find({
      course: courseId
    }).sort({ dueDate: 1 })

    return res.status(200).json(assignments)
  } catch (error) {
    console.error('Fetch assignments error:', error)
    return res.status(500).json({
      message: 'Server error while fetching assignments.'
    })
  }
})

// GET ONE ASSIGNMENT
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid assignment ID.'
      })
    }

    const assignment = await Assignment.findById(id)

    if (!assignment) {
      return res.status(404).json({
        message: 'Assignment not found.'
      })
    }

    const isInstructor =
      assignment.instructor.toString() === req.user.id

    if (!isInstructor) {
      const enrollment = await Enrollment.findOne({
        student: req.user.id,
        course: assignment.course
      })

      if (!enrollment) {
        return res.status(403).json({
          message: 'You are not allowed to view this assignment.'
        })
      }
    }

    return res.status(200).json(assignment)
  } catch (error) {
    console.error('Fetch assignment error:', error)
    return res.status(500).json({
      message: 'Server error while fetching assignment.'
    })
  }
})

module.exports = router
