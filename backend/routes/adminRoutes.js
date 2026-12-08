
const express = require('express');
const mongoose = require('mongoose');

const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const Certificate = require('../models/Certificate');

const {
    authMiddleware,
    adminOnly
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware, adminOnly);


// ========================================
// HELPER: DELETE ALL COURSE-RELATED DATA
// ========================================

async function deleteCourseRelatedData(courseIds) {
    if (!courseIds || courseIds.length === 0) {
        return;
    }

    const [assignments, quizzes] = await Promise.all([
        Assignment.find({
            course: { $in: courseIds }
        }).select('_id'),

        Quiz.find({
            course: { $in: courseIds }
        }).select('_id')
    ]);

    const assignmentIds = assignments.map(
        assignment => assignment._id
    );

    const quizIds = quizzes.map(
        quiz => quiz._id
    );

    // Delete assignment submissions
    await AssignmentSubmission.deleteMany({
        $or: [
            { course: { $in: courseIds } },
            { assignment: { $in: assignmentIds } }
        ]
    });

    // Delete quiz attempts
    await QuizAttempt.deleteMany({
        $or: [
            { course: { $in: courseIds } },
            { quiz: { $in: quizIds } }
        ]
    });

    // Delete quizzes
    await Quiz.deleteMany({
        course: { $in: courseIds }
    });

    // Delete assignments
    await Assignment.deleteMany({
        course: { $in: courseIds }
    });

    // Delete certificates
    await Certificate.deleteMany({
        course: { $in: courseIds }
    });

    // Delete enrollments
    await Enrollment.deleteMany({
        course: { $in: courseIds }
    });
}


// ========================================
// ADMIN DASHBOARD STATISTICS
// ========================================

router.get('/dashboard', async (req, res) => {
    try {
        const [
            totalStudents,
            totalInstructors,
            totalCourses,
            totalEnrollments
        ] = await Promise.all([
            User.countDocuments({ role: 'student' }),
            User.countDocuments({ role: 'instructor' }),
            Course.countDocuments(),
            Enrollment.countDocuments()
        ]);

        res.status(200).json({
            totalStudents,
            totalInstructors,
            totalCourses,
            totalEnrollments
        });

    } catch (error) {
        console.error('Admin dashboard error:', error);

        res.status(500).json({
            message: 'Failed to load dashboard statistics'
        });
    }
});


// ========================================
// GET ALL USERS
// ========================================

router.get('/users', async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json(users);

    } catch (error) {
        console.error('Admin users error:', error);

        res.status(500).json({
            message: 'Failed to load users'
        });
    }
});


// ========================================
// UPDATE USER ROLE
// ========================================

router.patch('/users/:id/role', async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        if (!['student', 'instructor'].includes(role)) {
            return res.status(400).json({
                message: 'Role must be student or instructor'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.role === 'admin') {
            return res.status(403).json({
                message: 'Admin account role cannot be changed here'
            });
        }

        user.role = role;
        await user.save();

        res.status(200).json({
            message: 'User role updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Update user role error:', error);

        res.status(500).json({
            message: 'Failed to update user role'
        });
    }
});


// ========================================
// DELETE USER AND ALL RELATED RECORDS
// DELETE /api/admin/users/:id
// ========================================

router.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        // Protect currently logged-in Admin
        const currentAdminId = String(
            req.user.id || req.user._id
        );

        if (id === currentAdminId) {
            return res.status(403).json({
                message: 'You cannot delete your own Admin account'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Protect all Admin accounts
        if (user.role === 'admin') {
            return res.status(403).json({
                message: 'Admin accounts cannot be deleted'
            });
        }

        // Find courses owned by this user
        const instructorCourses = await Course.find({
            instructor: id
        }).select('_id');

        const courseIds = instructorCourses.map(
            course => course._id
        );

        // Find assignments linked to this user or their courses
        const assignments = await Assignment.find({
            $or: [
                { instructor: id },
                { course: { $in: courseIds } }
            ]
        }).select('_id');

        const assignmentIds = assignments.map(
            assignment => assignment._id
        );

        // Find quizzes linked to this user or their courses
        const quizzes = await Quiz.find({
            $or: [
                { instructor: id },
                { course: { $in: courseIds } }
            ]
        }).select('_id');

        const quizIds = quizzes.map(
            quiz => quiz._id
        );

        // Delete assignment submissions
        // belonging to this student or their courses/assignments
        await AssignmentSubmission.deleteMany({
            $or: [
                { student: id },
                { course: { $in: courseIds } },
                { assignment: { $in: assignmentIds } }
            ]
        });

        // Delete quiz attempts
        // belonging to this student or their quizzes/courses
        await QuizAttempt.deleteMany({
            $or: [
                { student: id },
                { quiz: { $in: quizIds } },
                { course: { $in: courseIds } }
            ]
        });

        // Delete quizzes
        await Quiz.deleteMany({
            $or: [
                { instructor: id },
                { course: { $in: courseIds } }
            ]
        });

        // Delete assignments
        await Assignment.deleteMany({
            $or: [
                { instructor: id },
                { course: { $in: courseIds } }
            ]
        });

        // Delete certificates
        await Certificate.deleteMany({
            $or: [
                { student: id },
                { instructor: id },
                { course: { $in: courseIds } }
            ]
        });

        // Delete enrollments
        await Enrollment.deleteMany({
            $or: [
                { student: id },
                { course: { $in: courseIds } }
            ]
        });

        // Delete instructor-owned courses
        await Course.deleteMany({
            instructor: id
        });

        // Delete user after related cleanup
        await User.findByIdAndDelete(id);

        res.status(200).json({
            message: `${user.role} account and all related records deleted successfully`
        });

    } catch (error) {
        console.error('Admin delete user error:', error);

        res.status(500).json({
            message: 'Failed to delete user and related records'
        });
    }
});


// ========================================
// GET ALL COURSES
// ========================================

router.get('/courses', async (req, res) => {
    try {
        const courses = await Course.find()
            .populate('instructor', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json(courses);

    } catch (error) {
        console.error('Admin courses error:', error);

        res.status(500).json({
            message: 'Failed to load courses'
        });
    }
});


// ========================================
// DELETE COURSE AND RELATED DATA
// DELETE /api/admin/courses/:id
// ========================================

router.delete('/courses/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid course ID'
            });
        }

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            });
        }

        // Delete all linked records
        await deleteCourseRelatedData([course._id]);

        // Delete the course
        await Course.findByIdAndDelete(id);

        res.status(200).json({
            message: 'Course and all related records deleted successfully'
        });

    } catch (error) {
        console.error('Admin delete course error:', error);

        res.status(500).json({
            message: 'Failed to delete course and related records'
        });
    }
});


// ========================================
// GET ALL ENROLLMENTS
// ========================================

router.get('/enrollments', async (req, res) => {
    try {
        const enrollments = await Enrollment.find()
            .populate('student', 'name email')
            .populate('course', 'title category level')
            .sort({ enrolledAt: -1 });

        res.status(200).json(enrollments);

    } catch (error) {
        console.error('Admin enrollments error:', error);

        res.status(500).json({
            message: 'Failed to load enrollments'
        });
    }
});


module.exports = router;
