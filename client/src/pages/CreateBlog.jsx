import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactQuill from "react-quill-new";

import "react-quill-new/dist/quill.snow.css";
import "./Auth.css";

function CreateBlog() {
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("Technology");
    const [content, setContent] = useState("");
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const navigate = useNavigate();

    // Handle Image Selection
    const handleImageChange = (e) => {
        const selectedImage = e.target.files[0];

        if (!selectedImage) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/gif",
            "image/webp"
        ];

        if (!allowedTypes.includes(selectedImage.type)) {
            setError("Please select a valid image file.");
            return;
        }

        if (selectedImage.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            return;
        }

        setError("");
        setImage(selectedImage);

        setImagePreview(URL.createObjectURL(selectedImage));
    };

    // Submit Blog
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!title.trim()) {
            setError("Please enter a blog title.");
            return;
        }

        if (!content || content === "<p><br></p>") {
            setError("Please enter blog content.");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please login before creating a blog.");
            return;
        }

        try {
            const formData = new FormData();

            formData.append("title", title);
            formData.append("category", category);
            formData.append("content", content);

            if (image) {
                formData.append("image", image);
            }

            const response = await fetch(
                "http://localhost:5000/api/blogs",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to create blog.");
                return;
            }

            setSuccess("Blog published successfully!");

            setTimeout(() => {
                navigate("/");
            }, 1500);

        } catch (error) {
            setError("Unable to connect to server.");
        }
    };

    return (
        <div className="auth-container create-blog-container">

            <form
                className="auth-card create-blog-card"
                onSubmit={handleSubmit}
            >

                <h2>Create New Blog</h2>

                <p>Share your thoughts with the world.</p>

                {error && (
                    <div className="auth-error">{error}</div>
                )}

                {success && (
                    <div className="auth-success">{success}</div>
                )}

                {/* Blog Title */}

                <label>Blog Title</label>

                <input
                    type="text"
                    placeholder="Enter your blog title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                {/* Category */}

                <label>Category</label>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                >
                    <option value="Technology">Technology</option>
                    <option value="Education">Education</option>
                    <option value="Programming">Programming</option>
                    <option value="Science">Science</option>
                    <option value="Lifestyle">Lifestyle</option>
                    <option value="General">General</option>
                </select>

                {/* Image Upload */}

                <label>Upload Blog Image</label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                />

                {/* Image Preview */}

                {imagePreview && (
                    <div className="image-preview">
                        <p>Image Preview:</p>

                        <img
                            src={imagePreview}
                            alt="Blog Preview"
                            style={{
                                width: "100%",
                                maxHeight: "250px",
                                objectFit: "contain",
                                marginTop: "10px",
                                borderRadius: "8px"
                            }}
                        />
                    </div>
                )}

                {/* Blog Content */}

                <label>Blog Content</label>

                <div className="editor-container">
                    <ReactQuill
                        theme="snow"
                        value={content}
                        onChange={setContent}
                        placeholder="Write your blog here..."
                    />
                </div>

                {/* Submit */}

                <button
                    type="submit"
                    className="auth-button"
                >
                    Publish Blog
                </button>

            </form>

        </div>
    );
}

export default CreateBlog;