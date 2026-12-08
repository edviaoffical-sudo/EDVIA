
const express = require('express')
const mongoose = require('mongoose')

const AssignmentSubmission = require('../models/AssignmentSubmission')
const Assignment = require('../models/Assignment')
const Enrollment = require('../models/Enrollment')

const {
  authMiddleware,
  instructorOnly
} = require('../middleware/authMiddleware')

const router = express.Router()

// STUDENT: SUBMIT OR UPDATE ASSIGNMENT
router.post('/:assignmentId/submit', authMiddleware, async (req, res) => {
  try {
    const { assignmentId } = req.params
    const { answerText, submissionUrl } = req.body

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.status(400).json({
        message: 'Invalid assignment ID'
      })
    }

    if (
      (!answerText || !answerText.trim()) &&
      (!submissionUrl || !submissionUrl.trim())
    ) {
      return res.status(400).json({
        message: 'Enter an answer or provide a submission link'
      })
    }

    const assignment = await Assignment.findById(assignmentId)

    if (!assignment) {
      return res.status(404).json({
        message: 'Assignment not found'
      })
    }

    if (new Date() > new Date(assignment.dueDate)) {
      return res.status(400).json({
        message: 'Assignment submission deadline has passed'
      })
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: assignment.course
    })

    if (!enrollment) {
      return res.status(403).json({
        message: 'You are not enrolled in this course'
      })
    }

    const submission = await AssignmentSubmission.findOneAndUpdate(
      {
        assignment: assignmentId,
        student: req.user.id
      },
      {
        $set: {
          course: assignment.course,
          answerText: answerText || '',
          submissionUrl: submissionUrl || '',
          status: 'Submitted',
          marksAwarded: null,
          feedback: '',
          submittedAt: new Date(),
          gradedAt: null
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    )

    res.status(200).json({
      message: 'Assignment submitted successfully',
      submission
    })

  } catch (error) {
    console.error('Assignment submission error:', error)

    res.status(500).json({
      message: 'Failed to submit assignment',
      error: error.message
    })
  }
})

// STUDENT: VIEW OWN SUBMISSIONS
router.get('/my-submissions', authMiddleware, async (req, res) => {
  try {
    const submissions = await AssignmentSubmission.find({
      student: req.user.id
    })
      .populate('assignment')
      .populate('course', 'title')
      .sort({ submittedAt: -1 })

    res.json({
      submissions
    })

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch submissions',
      error: error.message
    })
  }
})

// INSTRUCTOR: VIEW SUBMISSIONS FOR AN ASSIGNMENT
router.get(
  '/:assignmentId',
  authMiddleware,
  instructorOnly,
  async (req, res) => {
    try {
      const { assignmentId } = req.params

      if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
        return res.status(400).json({
          message: 'Invalid assignment ID'
        })
      }

      const assignment = await Assignment.findById(assignmentId)

      if (!assignment) {
        return res.status(404).json({
          message: 'Assignment not found'
        })
      }

      if (String(assignment.instructor) !== String(req.user.id)) {
        return res.status(403).json({
          message: 'You cannot view submissions for this assignment'
        })
      }

      const submissions = await AssignmentSubmission.find({
        assignment: assignmentId
      })
        .populate('student', 'name email')
        .sort({ submittedAt: -1 })

      res.json({
        assignment,
        submissions
      })

    } catch (error) {
      res.status(500).json({
        message: 'Failed to fetch assignment submissions',
        error: error.message
      })
    }
  }
)

// INSTRUCTOR: GRADE A SUBMISSION
router.put(
  '/grade/:submissionId',
  authMiddleware,
  instructorOnly,
  async (req, res) => {
    try {
      const { submissionId } = req.params
      const { marksAwarded, feedback } = req.body

      if (!mongoose.Types.ObjectId.isValid(submissionId)) {
        return res.status(400).json({
          message: 'Invalid submission ID'
        })
      }

      const submission = await AssignmentSubmission.findById(submissionId)
        .populate('assignment')

      if (!submission) {
        return res.status(404).json({
          message: 'Submission not found'
        })
      }

      if (
        String(submission.assignment.instructor) !== String(req.user.id)
      ) {
        return res.status(403).json({
          message: 'You cannot grade this submission'
        })
      }

      const marks = Number(marksAwarded)

      if (
        marksAwarded === '' ||
        marksAwarded === null ||
        marksAwarded === undefined ||
        !Number.isFinite(marks) ||
        marks < 0 ||
        marks > submission.assignment.maxMarks
      ) {
        return res.status(400).json({
          message: `Marks must be between 0 and ${submission.assignment.maxMarks}`
        })
      }

      submission.marksAwarded = marks
      submission.feedback = feedback || ''
      submission.status = 'Graded'
      submission.gradedAt = new Date()

      await submission.save()

      res.json({
        message: 'Assignment graded successfully',
        submission
      })

    } catch (error) {
      res.status(500).json({
        message: 'Failed to grade assignment',
        error: error.message
      })
    }
  }
)

module.exports = router
