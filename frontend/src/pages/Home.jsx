
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./hero.css";

const benefits = [
  {
    number: "01",
    title: "Learn at Your Own Pace",
    description:
      "Access learning materials whenever you want and progress at a comfortable pace.",
    symbol: "◷",
  },
  {
    number: "02",
    title: "Track Your Progress",
    description:
      "Monitor your learning journey and stay motivated as you complete lessons.",
    symbol: "↗",
  },
  {
    number: "03",
    title: "Test Your Knowledge",
    description:
      "Practice what you learn through quizzes and assignments.",
    symbol: "✓",
  },
  {
    number: "04",
    title: "Earn Certificates",
    description:
      "Complete courses and earn certificates to showcase your achievements.",
    symbol: "✧",
  },
];

const steps = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Sign up for EDVIA and get access to your personal learning dashboard.",
    tag: "GET STARTED",
  },
  {
    number: "02",
    title: "Explore Courses",
    description:
      "Discover courses created by instructors and choose what interests you.",
    tag: "FIND YOUR PATH",
  },
  {
    number: "03",
    title: "Learn and Grow",
    description:
      "Complete lessons, take assessments and earn certificates.",
    tag: "ACHIEVE MORE",
  },
];

function Icon({ type, size = 18 }) {
  if (type === "arrow") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </svg>
    );
  }

  if (type === "search") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
    );
  }

  if (type === "check") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m5 12 4 4L19 6" />
      </svg>
    );
  }

  return null;
}

function Home() {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [courseError, setCourseError] = useState("");

  const goToCourses = (params = {}) => {
    const searchParams = new URLSearchParams(params);
    const queryString = searchParams.toString();

    navigate(queryString ? `/courses?${queryString}` : "/courses");
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const searchValue = query.trim();

    if (searchValue) {
      goToCourses({ search: searchValue });
    } else {
      goToCourses();
    }
  };

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoadingCourses(true);
        setCourseError("");

        const response = await fetch(
          "https://edvia-bis8.onrender.com/api/courses"
        );

        if (!response.ok) {
          throw new Error("Unable to load courses.");
        }

        const data = await response.json();

        const courseList = Array.isArray(data)
          ? data
          : Array.isArray(data.courses)
          ? data.courses
          : [];

        setCourses(courseList);
      } catch (error) {
        console.error("Course loading error:", error);
        setCourseError("Unable to load courses right now.");
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <main className="edvia-home">

      {/* HERO SECTION */}

      <section className="edvia-hero">
        <div className="edvia-container edvia-hero__grid">

          <div className="edvia-hero__content">
            <h1 className="edvia-hero__title">
              Learn more.
              <span>Achieve more.</span>
            </h1>

            <p className="edvia-hero__description">
              Discover new skills, explore meaningful courses and
              take the next step in your learning journey with EDVIA.
            </p>

            <form className="edvia-search" onSubmit={handleSearch}>
              <span className="edvia-search__icon">
                <Icon type="search" size={20} />
              </span>

              <input
                type="text"
                placeholder="What do you want to learn today?"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />

              <button type="submit">Search</button>
            </form>

            <div className="edvia-hero__actions">
              <Link to="/courses" className="edvia-primary-btn">
                Explore Courses
                <Icon type="arrow" />
              </Link>

              <Link to="/signup" className="edvia-secondary-btn">
                Get Started
              </Link>
            </div>

            <p className="edvia-hero__trust">
              <span className="edvia-trust-check">
                <Icon type="check" size={14} />
              </span>
              Learn at your own pace. Grow at your own speed.
            </p>
          </div>

          <div className="edvia-hero__visual">
            <div className="edvia-image-frame">
              <img
                src="/hero.png"
                alt="Students learning through online education"
              />
            </div>
          </div>

        </div>
      </section>

      {/* EXPLORE COURSES */}

      <section className="edvia-section edvia-categories">
        <div className="edvia-container">

          <div className="edvia-section-heading">
            <div>
              <span className="edvia-section-label">
                EXPLORE AND DISCOVER
              </span>

              <h2>Courses made for your growth</h2>

              <p>
                Explore courses created by our instructors and
                find something new to learn.
              </p>
            </div>

            <Link to="/courses" className="edvia-text-link">
              View all courses
              <Icon type="arrow" />
            </Link>
          </div>

          {loadingCourses ? (
            <div className="edvia-course-message">
              Loading courses...
            </div>
          ) : courseError ? (
            <div className="edvia-course-message">
              {courseError}
            </div>
          ) : courses.length === 0 ? (
            <div className="edvia-course-message">
              No courses available yet. Please check back soon!
            </div>
          ) : (
            <div className="edvia-category-grid">
              {courses.map((course) => (
                <article
                  className="edvia-category-card"
                  key={course._id}
                >
                  {course.thumbnail || course.image ? (
                    <img
                      className="edvia-course-thumbnail"
                      src={course.thumbnail || course.image}
                      alt={course.title || course.name || "Course"}
                    />
                  ) : (
                    <div className="edvia-category-icon purple">
                      {(course.title || course.name || "C")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  )}

                  <h3>{course.title || course.name}</h3>

                  <p>
                    {course.description ||
                      "Explore this course and start learning new skills."}
                  </p>

                  <span className="edvia-course-level">
                    {course.level || "All Levels"}
                  </span>

                  <Link
                    to={`/courses/${course._id}`}
                    className="edvia-card-link"
                  >
                    View Course
                    <Icon type="arrow" size={15} />
                  </Link>
                </article>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* LEARNING PATHS */}

      <section className="edvia-section edvia-paths">
        <div className="edvia-container">

          <div className="edvia-paths-heading">
            <span className="edvia-section-label">
              FIND YOUR DIRECTION
            </span>

            <h2>Choose your learning path</h2>

            <p>
              Start with an area that interests you and build
              skills step by step.
            </p>
          </div>

          <div className="edvia-path-grid">

            <article className="edvia-path-card edvia-path-purple">
              <div className="edvia-path-top">
                <span>PATH 01</span>
                <span className="edvia-path-symbol">{"</>"}</span>
              </div>

              <h3>Programming</h3>

              <p>
                Build strong coding foundations and develop
                problem-solving skills.
              </p>

              <button onClick={() => goToCourses({ topic: "Programming" })}>
                Explore Path
                <Icon type="arrow" size={15} />
              </button>
            </article>

            <article className="edvia-path-card edvia-path-blue">
              <div className="edvia-path-top">
                <span>PATH 02</span>
                <span className="edvia-path-symbol">⌘</span>
              </div>

              <h3>Web Development</h3>

              <p>
                Learn to create beautiful, responsive and
                interactive websites.
              </p>

              <button onClick={() => goToCourses({ topic: "Web Development" })}>
                Explore Path
                <Icon type="arrow" size={15} />
              </button>
            </article>

            <article className="edvia-path-card edvia-path-green">
              <div className="edvia-path-top">
                <span>PATH 03</span>
                <span className="edvia-path-symbol">✧</span>
              </div>

              <h3>Artificial Intelligence</h3>

              <p>
                Discover AI concepts and explore the
                technologies shaping the future.
              </p>

              <button
                onClick={() =>
                  goToCourses({ topic: "Artificial Intelligence" })
                }
              >
                Explore Path
                <Icon type="arrow" size={15} />
              </button>
            </article>

          </div>
        </div>
      </section>

      {/* WHY CHOOSE EDVIA */}

      <section className="edvia-section edvia-benefits">
        <div className="edvia-container edvia-benefits-layout">

          <div className="edvia-benefits-intro">
            <span className="edvia-section-label">
              THE EDVIA EXPERIENCE
            </span>

            <h2>
              Learning that moves
              <span>you forward.</span>
            </h2>

            <p>
              EDVIA brings learning, practice and achievement
              together in one place. Develop your skills and
              make every learning step count.
            </p>

            <Link to="/signup" className="edvia-primary-btn">
              Start Learning
              <Icon type="arrow" />
            </Link>
          </div>

          <div className="edvia-benefit-grid">
            {benefits.map((benefit) => (
              <article
                className="edvia-benefit-card"
                key={benefit.number}
              >
                <div className="edvia-benefit-top">
                  <span className="edvia-benefit-symbol">
                    {benefit.symbol}
                  </span>

                  <span className="edvia-benefit-number">
                    {benefit.number}
                  </span>
                </div>

                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* HOW EDVIA WORKS */}

      <section className="edvia-section edvia-how">
        <div className="edvia-container">

          <div className="edvia-how-heading">
            <span className="edvia-section-label">
              SIMPLE STEPS
            </span>

            <h2>How EDVIA works</h2>

            <p>
              Your learning journey starts with three simple steps.
            </p>
          </div>

          <div className="edvia-steps-grid">
            {steps.map((step, index) => (
              <article className="edvia-step-card" key={step.number}>
                <div className="edvia-step-number">
                  {step.number}
                </div>

                {index !== 2 && (
                  <div className="edvia-step-line" />
                )}

                <h3>{step.title}</h3>
                <p>{step.description}</p>

                <span className="edvia-step-tag">
                  {step.tag}
                </span>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* FINAL CTA */}

      <section className="edvia-final-cta">
        <div className="edvia-container edvia-final-cta__inner">

          <div>
            <span className="edvia-section-label">
              YOUR JOURNEY STARTS HERE
            </span>

            <h2>
              Ready to take the next step in your learning journey?
            </h2>

            <p>
              Discover new possibilities and start building
              skills that matter.
            </p>
          </div>

          <Link to="/signup" className="edvia-cta-button">
            Join EDVIA Today
            <Icon type="arrow" />
          </Link>

        </div>
      </section>

      {/* FOOTER */}

      <footer className="edvia-footer">
        <div className="edvia-container">

          <div className="edvia-footer__main">

            {/* Brand section */}

            <div className="edvia-footer-brand">
              <h2>
                ED<span>VIA</span>
              </h2>

              <p>
                Empowering learners through accessible online
                education, practical learning and skill development.
                Build your knowledge and achieve your goals with EDVIA.
              </p>

              <div className="edvia-footer-socials">
                <span title="Website">◎</span>
                <span title="Community">◉</span>
                <span title="Contact">☎</span>
                <span title="Video learning">▶</span>
              </div>
            </div>

            {/* Organization */}

            <div className="edvia-footer-column">
              <h3>Organization</h3>

              <Link to="/courses">Explore Courses</Link>
              <Link to="/signup">Join EDVIA</Link>
              <Link to="/login">Learner Login</Link>
            </div>

            {/* Support */}

            <div className="edvia-footer-column">
              <h3>Support</h3>

              <span>Learning Resources</span>
              <span>Course Assistance</span>
              <span>Account Support</span>
            </div>

          </div>

          {/* Copyright */}

          <div className="edvia-footer-bottom">
            © {new Date().getFullYear()} EDVIA. All rights reserved.
          </div>

        </div>
      </footer>

    </main>
  );
}

export default Home;
