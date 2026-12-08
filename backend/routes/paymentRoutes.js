
const express = require('express')
const crypto = require('crypto')

const Course = require('../models/Course')
const Payment = require('../models/Payment')
const Enrollment = require('../models/Enrollment')

const { authMiddleware } = require('../middleware/authMiddleware')

const router = express.Router()

// Only students can use the demo payment system
const studentOnly = (req, res, next) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      message: 'Only students can make course purchases'
    })
  }

  next()
}

// STEP 1: Create a demo payment order
router.post('/demo/create-order', authMiddleware, studentOnly, async (req, res) => {
  try {
    const { courseId } = req.body

    if (!courseId) {
      return res.status(400).json({
        message: 'Course ID is required'
      })
    }

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        message: 'Course not found'
      })
    }

    if (course.courseType !== 'paid' || course.price <= 0) {
      return res.status(400).json({
        message: 'This course is not a paid course'
      })
    }

    const existingEnrollment = await Enrollment.findOne({
      student: req.user.id,
      course: course._id
    })

    if (existingEnrollment) {
      return res.status(409).json({
        message: 'You are already enrolled in this course'
      })
    }

    const orderId = `DEMO_ORDER_${crypto.randomUUID()}`

    const payment = await Payment.create({
      student: req.user.id,
      course: course._id,
      orderId,
      amount: course.price,
      currency: 'INR',
      status: 'created'
    })

    return res.status(201).json({
      message: 'Demo payment order created',
      payment: {
        orderId: payment.orderId,
        amount: payment.amount,
        currency: payment.currency,
        courseTitle: course.title,
        paymentMode: 'DEMO'
      }
    })

  } catch (error) {
    console.error('Demo order error:', error.message)

    return res.status(500).json({
      message: 'Unable to create demo payment order'
    })
  }
})

// STEP 2: Simulate successful payment and activate enrollment
router.post('/demo/confirm', authMiddleware, studentOnly, async (req, res) => {
  try {
    const { orderId } = req.body

    if (!orderId || !orderId.startsWith('DEMO_ORDER_')) {
      return res.status(400).json({
        message: 'Invalid demo payment order'
      })
    }

    const payment = await Payment.findOne({
      orderId,
      student: req.user.id
    })

    if (!payment) {
      return res.status(404).json({
        message: 'Demo payment order not found'
      })
    }

    if (payment.status === 'failed') {
      return res.status(400).json({
        message: 'This payment has failed'
      })
    }

    const course = await Course.findById(payment.course)

    if (!course) {
      return res.status(404).json({
        message: 'Course not found'
      })
    }

    if (
      course.courseType !== 'paid' ||
      Number(course.price) !== Number(payment.amount)
    ) {
      return res.status(400).json({
        message: 'Course pricing has changed. Please create a new order.'
      })
    }

    const demoPaymentId = `DEMO_PAYMENT_${crypto.randomUUID()}`

    // Mark the demo payment as successful
    if (payment.status !== 'paid') {
      payment.status = 'paid'
      payment.paymentId = demoPaymentId
      await payment.save()
    }

    // Create or update enrollment without removing lesson progress
    const enrollment = await Enrollment.findOneAndUpdate(
      {
        student: req.user.id,
        course: course._id
      },
      {
        $setOnInsert: {
          student: req.user.id,
          course: course._id,
          enrolledAt: new Date(),
          completedLessons: []
        },
        $set: {
          paymentStatus: 'paid',
          paymentId: payment.paymentId || demoPaymentId,
          paymentOrderId: payment.orderId,
          amountPaid: payment.amount,
          currency: payment.currency
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    )

    return res.status(200).json({
      message: 'Demo payment successful! Course unlocked.',
      paymentMode: 'DEMO',
      paymentStatus: payment.status,
      enrollment
    })

  } catch (error) {
    console.error('Demo confirmation error:', error.message)

    return res.status(500).json({
      message: 'Unable to confirm demo payment'
    })
  }
})

module.exports = router
