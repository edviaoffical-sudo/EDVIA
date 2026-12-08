
import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './PaymentPage.css'

const API_URL = 'https://edvia-bis8.onrender.com/api'

function PaymentPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [processing, setProcessing] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false)

  const [billing, setBilling] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  })

  const [card, setCard] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  })

  const [upiId, setUpiId] = useState('')
  const [bank, setBank] = useState('')

  const token = localStorage.getItem('token')

  // FETCH COURSE DETAILS
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        if (!token) {
          navigate('/login')
          return
        }

        if (!courseId) {
          throw new Error('Course ID is missing.')
        }

        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_URL}/courses/${courseId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load course details.')
        }

        setCourse(data.course || data)
      } catch (err) {
        setError(err.message || 'Unable to load this course.')
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [courseId, navigate, token])

  const price = useMemo(() => {
    const value = Number(course?.price || course?.amount || 0)

    return Number.isFinite(value) && value > 0 ? value : 0
  }, [course])

  const discount = 0
  const tax = 0
  const total = Math.max(0, price - discount + tax)

  const formatPrice = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount)

  // BILLING FORM
  const updateBilling = (event) => {
    const { name, value } = event.target

    setBilling((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // CARD FORM
  const updateCard = (event) => {
    const { name, value } = event.target

    if (name === 'number') {
      const formatted = value
        .replace(/\D/g, '')
        .slice(0, 16)
        .replace(/(.{4})/g, '$1 ')
        .trim()

      setCard((previous) => ({
        ...previous,
        number: formatted
      }))
      return
    }

    if (name === 'expiry') {
      const digits = value.replace(/\D/g, '').slice(0, 4)

      const formatted =
        digits.length > 2
          ? `${digits.slice(0, 2)}/${digits.slice(2)}`
          : digits

      setCard((previous) => ({
        ...previous,
        expiry: formatted
      }))
      return
    }

    if (name === 'cvv') {
      setCard((previous) => ({
        ...previous,
        cvv: value.replace(/\D/g, '').slice(0, 4)
      }))
      return
    }

    setCard((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // VALIDATE BILLING DETAILS
  const validateBilling = () => {
    if (
      !billing.fullName.trim() ||
      !billing.email.trim() ||
      !billing.phone.trim() ||
      !billing.address.trim() ||
      !billing.city.trim() ||
      !billing.state.trim() ||
      !billing.pincode.trim()
    ) {
      setError('Please complete all billing details.')
      return false
    }

    if (!/^\S+@\S+\.\S+$/.test(billing.email)) {
      setError('Please enter a valid email address.')
      return false
    }

    if (!/^[0-9]{10}$/.test(billing.phone.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit phone number.')
      return false
    }

    if (!/^[0-9]{6}$/.test(billing.pincode)) {
      setError('Please enter a valid 6-digit PIN code.')
      return false
    }

    setError('')
    return true
  }

  // VALIDATE SELECTED PAYMENT METHOD
  const validatePayment = () => {
    if (paymentMethod === 'card') {
      const digits = card.number.replace(/\s/g, '')

      if (
        digits.length !== 16 ||
        !card.name.trim() ||
        !/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry) ||
        card.cvv.length < 3
      ) {
        setError('Please complete all sample card fields.')
        return false
      }
    }

    if (
      paymentMethod === 'upi' &&
      !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())
    ) {
      setError('Please enter a valid sample UPI ID.')
      return false
    }

    if (paymentMethod === 'netbanking' && !bank) {
      setError('Please select a bank to continue.')
      return false
    }

    setError('')
    return true
  }

  const goToPayment = () => {
    if (validateBilling()) {
      setStep(2)
    }
  }

  const goToReview = () => {
    if (validatePayment()) {
      setStep(3)
    }
  }

  // ENROLL STUDENT USING THE EXISTING EDVIA ENROLLMENT API
  const finishCheckout = async () => {
    try {
      setProcessing(true)
      setError('')

      if (!token) {
        navigate('/login')
        return
      }

      // First check whether the student is already enrolled.
      const checkResponse = await fetch(
        `${API_URL}/enrollments/check/${courseId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const checkData = await checkResponse.json()

      if (!checkResponse.ok) {
        throw new Error(
          checkData.message || 'Unable to check course enrollment.'
        )
      }

      if (checkData.enrolled) {
        setAlreadyEnrolled(true)
        setCompleted(true)
        return
      }

      // Use the same enrollment endpoint as CourseDetails.jsx.
      // No payment API is called.
      const response = await fetch(
        `${API_URL}/enrollments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            courseId: courseId
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Course enrollment failed.'
        )
      }

      setAlreadyEnrolled(false)
      setCompleted(true)

      // Clear payment form values after enrollment.
      setCard({
        number: '',
        name: '',
        expiry: '',
        cvv: ''
      })

      setUpiId('')
    } catch (err) {
      setError(
        err.message ||
        'Unable to complete course enrollment. Please try again.'
      )
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="payment-loading">
        <div className="payment-loader" />
        <p>Preparing your checkout...</p>
      </div>
    )
  }

  if (error && !course) {
    return (
      <div className="payment-error-page">
        <h2>Unable to open checkout</h2>
        <p>{error}</p>
        <button onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    )
  }

  if (!course) {
    return <p>Course not found.</p>
  }

  // SUCCESSFUL ENROLLMENT SCREEN
  if (completed) {
    return (
      <main className="checkout-page">
        <header className="checkout-header">
          <button
            className="checkout-brand"
            onClick={() => navigate('/dashboard')}
          >
            <span className="checkout-brand-mark">E</span>
            <span>EDVIA</span>
          </button>
        </header>

        <section className="checkout-result">
          <div className="result-icon">✓</div>

          <p className="checkout-eyebrow">
            COURSE ENROLLMENT
          </p>

          <h1>
            {alreadyEnrolled
              ? 'You are already enrolled!'
              : 'Enrollment successful!'}
          </h1>

          <p className="result-description">
            {alreadyEnrolled
              ? 'You already have access to this course. Continue learning from where you left off.'
              : 'You have successfully enrolled in this course. You can now access the lessons, videos, study materials and learning progress.'}
          </p>

          <div className="result-summary">
            <div>
              <span>Course</span>
              <strong>{course.title}</strong>
            </div>

            <div>
              <span>Enrollment status</span>
              <strong className="not-paid-status">
                Enrolled
              </strong>
            </div>

            <div>
              <span>Payment status</span>
              <strong>Not processed</strong>
            </div>

            <div>
              <span>Amount charged</span>
              <strong>₹0</strong>
            </div>
          </div>

          <p className="result-description">
            This is EDVIA's free checkout flow. No money was
            charged and no real payment was processed.
          </p>

          <button
            className="checkout-primary-button result-button"
            onClick={() => navigate(-1)}
          >
            Start Learning
          </button>

          <button
            className="checkout-text-button"
            onClick={() => navigate('/dashboard')}
          >
            Go to Dashboard
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="checkout-page">

      {/* HEADER */}
      <header className="checkout-header">
        <button
          className="checkout-brand"
          onClick={() => navigate('/dashboard')}
        >
          <span className="checkout-brand-mark">E</span>
          <span>EDVIA</span>
        </button>

        <div className="checkout-header-right">
          <span className="checkout-lock">▣</span>
          <span>Checkout</span>
        </div>
      </header>

      <div className="checkout-container">

        {/* PAGE HEADING */}
        <div className="checkout-heading">
          <div>
            <p className="checkout-eyebrow">
              EDVIA LEARNING
            </p>

            <h1>Complete your order</h1>

            <p>
              Review your course details and billing information.
            </p>
          </div>

          <button
            className="back-to-course"
            onClick={() => navigate(-1)}
          >
            ← Back to course
          </button>
        </div>

        {/* CHECKOUT STEPS */}
        <div className="checkout-steps">
          {[
            { number: 1, label: 'Billing details' },
            { number: 2, label: 'Payment method' },
            { number: 3, label: 'Review order' }
          ].map((item) => (
            <div
              className={`checkout-step ${
                step >= item.number ? 'active' : ''
              }`}
              key={item.number}
            >
              <span className="step-number">
                {step > item.number ? '✓' : item.number}
              </span>

              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="checkout-layout">

          {/* MAIN CHECKOUT AREA */}
          <section className="checkout-main-card">

            {error && (
              <div className="checkout-error">
                {error}
              </div>
            )}

            {/* STEP 1: BILLING */}
            {step === 1 && (
              <div className="checkout-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">
                      STEP 01
                    </span>

                    <h2>Billing information</h2>

                    <p>
                      Enter the details for your order.
                    </p>
                  </div>

                  <span className="section-icon">01</span>
                </div>

                <div className="checkout-form-grid">
                  <label className="checkout-field full-field">
                    Full name

                    <input
                      name="fullName"
                      value={billing.fullName}
                      onChange={updateBilling}
                      placeholder="Enter your full name"
                      autoComplete="name"
                    />
                  </label>

                  <label className="checkout-field">
                    Email address

                    <input
                      type="email"
                      name="email"
                      value={billing.email}
                      onChange={updateBilling}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </label>

                  <label className="checkout-field">
                    Phone number

                    <input
                      name="phone"
                      value={billing.phone}
                      onChange={updateBilling}
                      placeholder="10-digit mobile number"
                      inputMode="numeric"
                      autoComplete="tel"
                    />
                  </label>

                  <label className="checkout-field full-field">
                    Billing address

                    <input
                      name="address"
                      value={billing.address}
                      onChange={updateBilling}
                      placeholder="House number, street and area"
                      autoComplete="street-address"
                    />
                  </label>

                  <label className="checkout-field">
                    City

                    <input
                      name="city"
                      value={billing.city}
                      onChange={updateBilling}
                      placeholder="City"
                      autoComplete="address-level2"
                    />
                  </label>

                  <label className="checkout-field">
                    State

                    <input
                      name="state"
                      value={billing.state}
                      onChange={updateBilling}
                      placeholder="State"
                      autoComplete="address-level1"
                    />
                  </label>

                  <label className="checkout-field">
                    PIN code

                    <input
                      name="pincode"
                      value={billing.pincode}
                      onChange={updateBilling}
                      placeholder="6-digit PIN code"
                      inputMode="numeric"
                      autoComplete="postal-code"
                    />
                  </label>
                </div>

                <button
                  className="checkout-primary-button"
                  onClick={goToPayment}
                >
                  Continue to payment <span>→</span>
                </button>
              </div>
            )}

            {/* STEP 2: PAYMENT METHOD */}
            {step === 2 && (
              <div className="checkout-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">
                      STEP 02
                    </span>

                    <h2>Choose payment method</h2>

                    <p>
                      Select a payment option for your checkout preview.
                    </p>
                  </div>

                  <span className="section-icon">02</span>
                </div>

                <div className="payment-method-list">

                  <button
                    type="button"
                    className={`payment-method-option ${
                      paymentMethod === 'card' ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setPaymentMethod('card')
                      setError('')
                    }}
                  >
                    <span className="method-radio">
                      {paymentMethod === 'card' && <span />}
                    </span>

                    <span className="method-symbol">▰</span>

                    <span className="method-copy">
                      <strong>Credit / Debit Card</strong>
                      <small>Visa, Mastercard and RuPay</small>
                    </span>

                    <span className="method-brands">
                      VISA · MASTER
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`payment-method-option ${
                      paymentMethod === 'upi' ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setPaymentMethod('upi')
                      setError('')
                    }}
                  >
                    <span className="method-radio">
                      {paymentMethod === 'upi' && <span />}
                    </span>

                    <span className="method-symbol upi-symbol">
                      U
                    </span>

                    <span className="method-copy">
                      <strong>UPI</strong>
                      <small>
                        Google Pay, PhonePe, Paytm and BHIM
                      </small>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`payment-method-option ${
                      paymentMethod === 'netbanking' ? 'selected' : ''
                    }`}
                    onClick={() => {
                      setPaymentMethod('netbanking')
                      setError('')
                    }}
                  >
                    <span className="method-radio">
                      {paymentMethod === 'netbanking' && <span />}
                    </span>

                    <span className="method-symbol bank-symbol">
                      ▥
                    </span>

                    <span className="method-copy">
                      <strong>Net Banking</strong>
                      <small>Choose your bank</small>
                    </span>
                  </button>

                </div>

                {paymentMethod === 'card' && (
                  <div className="payment-detail-panel">
                    <h3>Card information</h3>

                    <p className="form-note">
                      Use sample details only. Do not enter real
                      card credentials. No card payment will be made.
                    </p>

                    <label className="checkout-field">
                      Card number

                      <input
                        name="number"
                        value={card.number}
                        onChange={updateCard}
                        placeholder="1234 5678 9012 3456"
                        inputMode="numeric"
                        autoComplete="off"
                      />
                    </label>

                    <label className="checkout-field">
                      Cardholder name

                      <input
                        name="name"
                        value={card.name}
                        onChange={updateCard}
                        placeholder="Name on card"
                        autoComplete="off"
                      />
                    </label>

                    <div className="checkout-form-grid">
                      <label className="checkout-field">
                        Expiry date

                        <input
                          name="expiry"
                          value={card.expiry}
                          onChange={updateCard}
                          placeholder="MM/YY"
                          inputMode="numeric"
                          autoComplete="off"
                        />
                      </label>

                      <label className="checkout-field">
                        CVV

                        <input
                          name="cvv"
                          type="password"
                          value={card.cvv}
                          onChange={updateCard}
                          placeholder="•••"
                          inputMode="numeric"
                          autoComplete="off"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="payment-detail-panel">
                    <h3>UPI details</h3>

                    <p className="form-note">
                      Enter a sample UPI ID for the checkout preview.
                      No payment request will be sent.
                    </p>

                    <label className="checkout-field">
                      UPI ID

                      <input
                        value={upiId}
                        onChange={(event) =>
                          setUpiId(event.target.value)
                        }
                        placeholder="yourname@upi"
                        autoComplete="off"
                      />
                    </label>

                    <div className="upi-apps">
                      <span>Google Pay</span>
                      <span>PhonePe</span>
                      <span>Paytm</span>
                      <span>BHIM</span>
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="payment-detail-panel">
                    <h3>Select your bank</h3>

                    <p className="form-note">
                      Choose a bank for the checkout preview.
                      No bank connection will be made.
                    </p>

                    <label className="checkout-field">
                      Bank

                      <select
                        value={bank}
                        onChange={(event) =>
                          setBank(event.target.value)
                        }
                      >
                        <option value="">Select your bank</option>
                        <option value="State Bank of India">
                          State Bank of India
                        </option>
                        <option value="HDFC Bank">HDFC Bank</option>
                        <option value="ICICI Bank">ICICI Bank</option>
                        <option value="Axis Bank">Axis Bank</option>
                        <option value="Kotak Mahindra Bank">
                          Kotak Mahindra Bank
                        </option>
                        <option value="Canara Bank">Canara Bank</option>
                        <option value="Bank of Baroda">
                          Bank of Baroda
                        </option>
                      </select>
                    </label>
                  </div>
                )}

                <div className="checkout-button-row">
                  <button
                    className="checkout-secondary-button"
                    onClick={() => {
                      setError('')
                      setStep(1)
                    }}
                  >
                    ← Back
                  </button>

                  <button
                    className="checkout-primary-button"
                    onClick={goToReview}
                  >
                    Review order <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: REVIEW */}
            {step === 3 && (
              <div className="checkout-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">
                      STEP 03
                    </span>

                    <h2>Review your order</h2>

                    <p>
                      Check your details before enrolling.
                    </p>
                  </div>

                  <span className="section-icon">03</span>
                </div>

                <div className="review-block">
                  <div className="review-block-heading">
                    <h3>Billing details</h3>

                    <button onClick={() => setStep(1)}>
                      Edit
                    </button>
                  </div>

                  <p><strong>{billing.fullName}</strong></p>
                  <p>{billing.email} · {billing.phone}</p>
                  <p>
                    {billing.address}, {billing.city}, {billing.state}
                    {' - '}{billing.pincode}
                  </p>
                </div>

                <div className="review-block">
                  <div className="review-block-heading">
                    <h3>Selected payment method</h3>

                    <button onClick={() => setStep(2)}>
                      Edit
                    </button>
                  </div>

                  {paymentMethod === 'card' && (
                    <p>
                      Credit / Debit Card · ending in{' '}
                      {card.number.replace(/\s/g, '').slice(-4)}
                    </p>
                  )}

                  {paymentMethod === 'upi' && (
                    <p>UPI · {upiId}</p>
                  )}

                  {paymentMethod === 'netbanking' && (
                    <p>Net Banking · {bank}</p>
                  )}
                </div>

                <div className="review-notice">
                  <strong>EDVIA free enrollment</strong>

                  <p>
                    No payment will be processed. When you continue,
                    EDVIA will enroll you in this course directly.
                    No money will be charged.
                  </p>
                </div>

                <div className="checkout-button-row">
                  <button
                    className="checkout-secondary-button"
                    onClick={() => setStep(2)}
                    disabled={processing}
                  >
                    ← Back
                  </button>

                  <button
                    className="checkout-primary-button"
                    onClick={finishCheckout}
                    disabled={processing}
                  >
                    {processing
                      ? 'Enrolling...'
                      : 'Confirm Enrollment'}
                  </button>
                </div>
              </div>
            )}

          </section>

          {/* ORDER SUMMARY */}
          <aside className="checkout-sidebar">
            <div className="order-card">
              <p className="order-card-label">
                ORDER SUMMARY
              </p>

              <h2>Your course</h2>

              {course.thumbnail ? (
                <img
                  className="order-course-image"
                  src={course.thumbnail}
                  alt={course.title}
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                  }}
                />
              ) : (
                <div className="order-course-placeholder">
                  EDVIA
                </div>
              )}

              <h3>{course.title}</h3>

              <p className="order-course-description">
                {course.description ||
                  'Expand your knowledge with this course.'}
              </p>

              <div className="order-divider" />

              <div className="price-row">
                <span>Course price</span>
                <strong>{formatPrice(price)}</strong>
              </div>

              <div className="price-row">
                <span>Discount</span>
                <strong>{formatPrice(discount)}</strong>
              </div>

              <div className="price-row">
                <span>Tax</span>
                <strong>{formatPrice(tax)}</strong>
              </div>

              <div className="order-divider" />

              <div className="price-total">
                <span>Amount displayed</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <p className="order-currency-note">
                All displayed prices are in Indian Rupees (INR).
                No payment will be collected.
              </p>
            </div>

            <div className="checkout-assurance">
              <div className="assurance-item">
                <span>✓</span>

                <div>
                  <strong>Course enrollment</strong>
                  <small>
                    Enrollment is completed through EDVIA.
                  </small>
                </div>
              </div>

              <div className="assurance-item">
                <span>▣</span>

                <div>
                  <strong>No payment transaction</strong>
                  <small>
                    No card or bank payment is processed.
                  </small>
                </div>
              </div>
            </div>

            <p className="checkout-disclaimer">
              EDVIA free enrollment checkout. Payment processing
              is not enabled. Do not enter real payment credentials.
            </p>
          </aside>
        </div>
      </div>

      <footer className="checkout-footer">
        © 2026 EDVIA. All rights reserved.
      </footer>
    </main>
  )
}

export default PaymentPage
