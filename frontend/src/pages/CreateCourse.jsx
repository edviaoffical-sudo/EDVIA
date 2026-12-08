
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateCourse.css";

function CreateCourse() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    level: "Beginner",
    thumbnail: ""
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const response = await fetch("https://edvia-bis8.onrender.com/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Course creation failed");
        return;
      }

      setMessage("Course created successfully!");

      setTimeout(() => {
        navigate("/instructor-dashboard");
      }, 1500);

    } catch (error) {
      setMessage("Unable to connect to the server");
    }
  };

  return (
    <div className="create-course-page">
      <div className="create-course-card">

        <div className="create-course-header">
          <span className="create-course-label">EDVIA INSTRUCTOR</span>
          <h1>Create a New Course</h1>
          <p>Share your knowledge and create a learning experience.</p>
        </div>

        <form onSubmit={handleSubmit} className="create-course-form">

          <div className="create-course-field">
            <label>Course Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter your course title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="create-course-field">
            <label>Course Description</label>
            <textarea
              name="description"
              placeholder="Briefly describe what students will learn"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="create-course-row">

            <div className="create-course-field">
              <label>Category</label>
              <input
                type="text"
                name="category"
                placeholder="e.g. Programming"
                value={formData.category}
                onChange={handleChange}
                required
              />
            </div>

            <div className="create-course-field">
              <label>Difficulty Level</label>
              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

          </div>

          <div className="create-course-field">
            <label>Course Thumbnail <span>(Optional)</span></label>
            <input
              type="text"
              name="thumbnail"
              placeholder="Paste thumbnail image URL"
              value={formData.thumbnail}
              onChange={handleChange}
            />
          </div>

          {message && (
            <p className="create-course-message">{message}</p>
          )}

          <div className="create-course-actions">
            <button
              type="button"
              className="create-course-cancel"
              onClick={() => navigate("/instructor-dashboard")}
            >
              Cancel
            </button>

            <button type="submit" className="create-course-submit">
              Create Course
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateCourse;
