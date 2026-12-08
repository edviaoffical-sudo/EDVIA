
const express = require('express')
const mongoose = require('mongoose')
const Course = require('../models/Course')
const { authMiddleware } = require('../middleware/authMiddleware')

const router = express.Router()

// ADMIN: Update course pricing
router.put(
  '/:courseId/pricing',
  authMiddleware,
  async (req, res) => {
    try {
      // Only admin can change course prices
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          message: 'Only administrators can manage course pricing'
        })
      }

      const { courseType, price } = req.body
      const { courseId } = req.params

      if (!mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({
          message: 'Invalid course ID'
        })
      }

      if (!['free', 'paid'].includes(courseType)) {
        return res.status(400).json({
          message: 'Course type must be free or paid'
        })
      }

      const numericPrice = Number(price)

      if (
        !Number.isFinite(numericPrice) ||
        numericPrice < 0
      ) {
        return res.status(400).json({
          message: 'Please enter a valid course price'
        })
      }

      if (courseType === 'free' && numericPrice !== 0) {
        return res.status(400).json({
          message: 'Free courses must have a price of zero'
        })
      }

      if (courseType === 'paid' && numericPrice <= 0) {
        return res.status(400).json({
          message: 'Paid courses must have a price greater than zero'
        })
      }

      const course = await Course.findByIdAndUpdate(
        courseId,
        {
          courseType,
          price: courseType === 'free' ? 0 : numericPrice,
          currency: 'INR'
        },
        {
          new: true,
          runValidators: true
        }
      )

      if (!course) {
        return res.status(404).json({
          message: 'Course not found'
        })
      }

      return res.status(200).json({
        message: 'Course pricing updated successfully',
        course
      })

    } catch (error) {
      console.error('Course pricing error:', error.message)

      return res.status(500).json({
        message: 'Unable to update course pricing'
      })
    }
  }
)

module.exports = router
