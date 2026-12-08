import { useEffect, useState } from 'react'
import '../App.css'
import './AdminDashboard.css'

const API_URL = 'https://edvia-bis8.onrender.com/api/admin'
const PRICING_API = 'https://edvia-bis8.onrender.com/api/admin-course-pricing'

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalInstructors: 0,
    totalCourses: 0,
    totalEnrollments: 0
  })

  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])

  const [pricingDrafts, setPricingDrafts] = useState({})
  const [savingPricingId, setSavingPricingId] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [deletingUserId, setDeletingUserId] = useState(null)

  const token = localStorage.getItem('token')
  const admin = JSON.parse(localStorage.getItem('user') || '{}')

  // FETCH ADMIN DATA
  const fetchData = async () => {
    setLoading(true)
    setError('')

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [statsRes, usersRes, coursesRes, enrollmentsRes] =
        await Promise.all([
          fetch(`${API_URL}/dashboard`, { headers }),
          fetch(`${API_URL}/users`, { headers }),
          fetch(`${API_URL}/courses`, { headers }),
          fetch(`${API_URL}/enrollments`, { headers })
        ])

      if (
        !statsRes.ok ||
        !usersRes.ok ||
        !coursesRes.ok ||
        !enrollmentsRes.ok
      ) {
        throw new Error('Unable to load Admin data. Please check your login.')
      }

      const statsData = await statsRes.json()
      const usersData = await usersRes.json()
      const coursesData = await coursesRes.json()
      const enrollmentsData = await enrollmentsRes.json()

      setStats(statsData)
      setUsers(usersData)
      setCourses(coursesData)
      setEnrollments(enrollmentsData)

      const drafts = {}

      coursesData.forEach(course => {
        drafts[course._id] = {
          courseType: course.courseType || 'free',
          price: course.price ?? 0
        }
      })

      setPricingDrafts(drafts)
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // UPDATE COURSE PRICING
  const handlePricingChange = (courseId, field, value) => {
    setPricingDrafts(previous => ({
      ...previous,
      [courseId]: {
        ...previous[courseId],
        [field]: value
      }
    }))
  }

  const saveCoursePricing = async (courseId, courseTitle) => {
    const pricing = pricingDrafts[courseId]

    if (!pricing) {
      alert('Pricing details are missing.')
      return
    }

    const courseType = pricing.courseType
    const price = courseType === 'free' ? 0 : Number(pricing.price)

    if (courseType === 'paid' && (!Number.isFinite(price) || price <= 0)) {
      alert('Please enter a valid price greater than ₹0.')
      return
    }

    const confirmed = window.confirm(
      `Update pricing for "${courseTitle}"?\n\nCourse Type: ${courseType.toUpperCase()}\nPrice: ₹${price}`
    )

    if (!confirmed) return

    setSavingPricingId(courseId)

    try {
      const response = await fetch(`${PRICING_API}/${courseId}/pricing`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseType,
          price,
          currency: 'INR'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update course pricing.')
      }

      alert('Course pricing updated successfully!')
      await fetchData()
    } catch (err) {
      alert(err.message)
    } finally {
      setSavingPricingId(null)
    }
  }

  // UPDATE USER ROLE
  const updateUserRole = async (userId, newRole) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this user's role to ${newRole}?`
    )

    if (!confirmed) return

    setUpdatingId(userId)

    try {
      const response = await fetch(`${API_URL}/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update user role')
      }

      alert('User role updated successfully!')
      await fetchData()
    } catch (err) {
      alert(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  // DELETE USER
  const deleteUser = async (userId, userName, userRole) => {
    const warning =
      userRole === 'instructor'
        ? `Delete instructor "${userName}"?\n\nThis will also delete their courses and related enrollment records.`
        : `Delete student "${userName}"?\n\nThis will also delete their enrollment records.`

    const confirmed = window.confirm(
      `${warning}\n\nThis action cannot be undone.`
    )

    if (!confirmed) return

    setDeletingUserId(userId)

    try {
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete user')
      }

      alert(data.message || 'User deleted successfully!')
      await fetchData()
    } catch (err) {
      alert(err.message)
    } finally {
      setDeletingUserId(null)
    }
  }

  // DELETE COURSE
  const deleteCourse = async (courseId, courseTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${courseTitle}"? This will also delete its enrollment records. This action cannot be undone.`
    )

    if (!confirmed) return

    setDeletingId(courseId)

    try {
      const response = await fetch(`${API_URL}/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete course')
      }

      alert('Course deleted successfully!')
      await fetchData()
    } catch (err) {
      alert(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  // DASHBOARD STATISTICS
  const statCards = [
    {
      label: 'Total Students',
      value: stats.totalStudents,
      icon: '🎓',
      className: 'admin-stat-students'
    },
    {
      label: 'Total Instructors',
      value: stats.totalInstructors,
      icon: '👨‍🏫',
      className: 'admin-stat-instructors'
    },
    {
      label: 'Total Courses',
      value: stats.totalCourses,
      icon: '📚',
      className: 'admin-stat-courses'
    },
    {
      label: 'Total Enrollments',
      value: stats.totalEnrollments,
      icon: '📝',
      className: 'admin-stat-enrollments'
    }
  ]

  if (loading) {
    return (
      <main className="admin-page">
        <div className="admin-loading">
          <div className="admin-loader"></div>
          <h2>Loading Admin Dashboard...</h2>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <div className="admin-container">

        {/* HEADER */}
        <header className="admin-header">
          <div className="admin-header-content">
            <span className="admin-eyebrow">EDVIA CONTROL CENTER</span>

            <h1>Admin Dashboard</h1>

            <p>
              Welcome, {admin.name || 'Admin'}! Manage your EDVIA platform.
            </p>
          </div>

          <button className="admin-refresh-button" onClick={fetchData}>
            <span>↻</span> Refresh Data
          </button>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="admin-error">
            <div>
              <strong>Unable to load dashboard</strong>
              <p>{error}</p>
            </div>

            <button onClick={fetchData}>Retry</button>
          </div>
        )}

        {/* NAVIGATION TABS */}
        <nav className="admin-tabs">
          {['overview', 'users', 'courses', 'enrollments'].map(tab => (
            <button
              key={tab}
              className={`admin-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'overview' && '▦'}
              {tab === 'users' && '♙'}
              {tab === 'courses' && '▤'}
              {tab === 'enrollments' && '▧'}
              <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
            </button>
          ))}
        </nav>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <section className="admin-overview">
            <div className="admin-section-heading">
              <div>
                <span className="admin-eyebrow">PLATFORM ANALYTICS</span>
                <h2>Overview</h2>
                <p>A snapshot of your learning platform.</p>
              </div>
            </div>

            <div className="admin-stats-grid">
              {statCards.map(card => (
                <article
                  className={`admin-stat-card ${card.className}`}
                  key={card.label}
                >
                  <div className="admin-stat-top">
                    <span className="admin-stat-label">{card.label}</span>
                    <span className="admin-stat-icon">{card.icon}</span>
                  </div>

                  <h3>{card.value}</h3>
                  <span className="admin-stat-caption">Platform total</span>
                </article>
              ))}
            </div>

            <section className="admin-overview-panel">
              <div className="admin-panel-heading">
                <span className="admin-panel-icon">✦</span>
                <div>
                  <h2>Platform Overview</h2>
                  <p>Your EDVIA learning community at a glance.</p>
                </div>
              </div>

              <div className="admin-overview-summary">
                <div>
                  <strong>{stats.totalStudents}</strong>
                  <span>Students</span>
                </div>

                <div>
                  <strong>{stats.totalInstructors}</strong>
                  <span>Instructors</span>
                </div>

                <div>
                  <strong>{stats.totalCourses}</strong>
                  <span>Courses</span>
                </div>

                <div>
                  <strong>{stats.totalEnrollments}</strong>
                  <span>Enrollments</span>
                </div>
              </div>
            </section>
          </section>
        )}

        {/* USER MANAGEMENT */}
        {activeTab === 'users' && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <span className="admin-panel-icon">♙</span>
              <div>
                <h2>User Management</h2>
                <p>Manage student and instructor accounts.</p>
              </div>
              <span className="admin-count">{users.length} Users</span>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Change Role</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td className="admin-primary-cell">{user.name}</td>
                      <td>{user.email}</td>

                      <td>
                        <span className={`admin-role-badge ${user.role}`}>
                          {user.role}
                        </span>
                      </td>

                      <td>
                        {user.role === 'admin' ? (
                          <span className="admin-protected">Protected Admin</span>
                        ) : (
                          <select
                            className="admin-select"
                            value={user.role}
                            disabled={
                              updatingId === user._id ||
                              deletingUserId === user._id
                            }
                            onChange={e =>
                              updateUserRole(user._id, e.target.value)
                            }
                          >
                            <option value="student">Student</option>
                            <option value="instructor">Instructor</option>
                          </select>
                        )}
                      </td>

                      <td>
                        {user.role === 'admin' ? (
                          <span className="admin-protected">Protected</span>
                        ) : (
                          <button
                            className="admin-delete-button"
                            disabled={
                              deletingUserId === user._id ||
                              updatingId === user._id
                            }
                            onClick={() =>
                              deleteUser(user._id, user.name, user.role)
                            }
                          >
                            {deletingUserId === user._id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {users.length === 0 && (
                    <tr>
                      <td colSpan="5" className="admin-empty-cell">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* COURSE MANAGEMENT */}
        {activeTab === 'courses' && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <span className="admin-panel-icon">▤</span>
              <div>
                <h2>Course Management</h2>
                <p>Set each course as Free or Paid and manage its price.</p>
              </div>
              <span className="admin-count">{courses.length} Courses</span>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table admin-course-table">
                <thead>
                  <tr>
                    <th>Course Title</th>
                    <th>Category</th>
                    <th>Level</th>
                    <th>Instructor</th>
                    <th>Course Type</th>
                    <th>Price (₹)</th>
                    <th>Save Pricing</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map(course => {
                    const pricing = pricingDrafts[course._id] || {
                      courseType: course.courseType || 'free',
                      price: course.price ?? 0
                    }

                    return (
                      <tr key={course._id}>
                        <td className="admin-primary-cell">{course.title}</td>
                        <td>{course.category}</td>
                        <td>{course.level}</td>
                        <td>{course.instructor?.name || 'Unknown'}</td>

                        <td>
                          <select
                            className="admin-select"
                            value={pricing.courseType}
                            disabled={savingPricingId === course._id}
                            onChange={e =>
                              handlePricingChange(
                                course._id,
                                'courseType',
                                e.target.value
                              )
                            }
                          >
                            <option value="free">Free</option>
                            <option value="paid">Paid</option>
                          </select>
                        </td>

                        <td>
                          <input
                            className="admin-price-input"
                            type="number"
                            min="0"
                            step="1"
                            value={
                              pricing.courseType === 'free' ? 0 : pricing.price
                            }
                            disabled={
                              pricing.courseType === 'free' ||
                              savingPricingId === course._id
                            }
                            placeholder="Enter price"
                            onChange={e =>
                              handlePricingChange(
                                course._id,
                                'price',
                                e.target.value
                              )
                            }
                          />
                        </td>

                        <td>
                          <button
                            className="admin-save-button"
                            disabled={savingPricingId === course._id}
                            onClick={() =>
                              saveCoursePricing(course._id, course.title)
                            }
                          >
                            {savingPricingId === course._id
                              ? 'Saving...'
                              : 'Save Pricing'}
                          </button>
                        </td>

                        <td>
                          <button
                            className="admin-delete-button"
                            disabled={deletingId === course._id}
                            onClick={() =>
                              deleteCourse(course._id, course.title)
                            }
                          >
                            {deletingId === course._id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}

                  {courses.length === 0 && (
                    <tr>
                      <td colSpan="8" className="admin-empty-cell">
                        No courses available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ENROLLMENT MANAGEMENT */}
        {activeTab === 'enrollments' && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <span className="admin-panel-icon">▧</span>
              <div>
                <h2>Enrollment Management</h2>
                <p>View student course enrollment records.</p>
              </div>
              <span className="admin-count">
                {enrollments.length} Enrollments
              </span>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Enrollment Date</th>
                  </tr>
                </thead>

                <tbody>
                  {enrollments.map(enrollment => (
                    <tr key={enrollment._id}>
                      <td className="admin-primary-cell">
                        {enrollment.student?.name || 'Unknown'}
                      </td>

                      <td>{enrollment.student?.email || 'Unknown'}</td>

                      <td>{enrollment.course?.title || 'Unknown'}</td>

                      <td>
                        {enrollment.enrolledAt
                          ? new Date(enrollment.enrolledAt).toLocaleDateString()
                          : 'N/A'}
                      </td>
                    </tr>
                  ))}

                  {enrollments.length === 0 && (
                    <tr>
                      <td colSpan="4" className="admin-empty-cell">
                        No enrollments available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <footer className="admin-footer">
          <span>EDVIA</span>
          <p>Administration • Learning Management System</p>
        </footer>
      </div>
    </main>
  )
}

export default AdminDashboard