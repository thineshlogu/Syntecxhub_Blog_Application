import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactQuill from "react-quill-new";

import "react-quill-new/dist/quill.snow.css";
import "./Auth.css";

function EditBlog() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("Technology");
    const [content, setContent] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/blogs/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load blog");
                }

                setTitle(data.title);
                setCategory(data.category);
                setContent(data.content);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchBlog();
    }, [id]);

    const handleUpdate = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const token = localStorage.getItem("token");

        if (!token) {
            setError("Please login before editing a blog.");
            return;
        }

        if (!content || content === "<p><br></p>") {
            setError("Please enter blog content.");
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/blogs/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title,
                        category,
                        content
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to update blog.");
                return;
            }

            setSuccess("Blog updated successfully!");

            setTimeout(() => {
                navigate("/");
            }, 1500);

        } catch (err) {
            setError("Unable to connect to server.");
        }
    };

    if (loading) {
        return <h2>Loading blog...</h2>;
    }

    return (
        <div className="auth-container create-blog-container">
            <form
                className="auth-card create-blog-card"
                onSubmit={handleUpdate}
            >
                <h2>Edit Blog</h2>
                <p>Update your blog post.</p>

                {error && <div className="auth-error">{error}</div>}
                {success && <div className="auth-success">{success}</div>}

                <label>Blog Title</label>

                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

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

                <label>Blog Content</label>

                <div className="editor-container">
                    <ReactQuill
                        theme="snow"
                        value={content}
                        onChange={setContent}
                    />
                </div>

                <button type="submit" className="auth-button">
                    Update Blog
                </button>
            </form>
        </div>
    );
}

export default EditBlog;