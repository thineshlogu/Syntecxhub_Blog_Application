import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./BlogDetails.css";

function BlogDetails() {
    const { id } = useParams();

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [commentText, setCommentText] = useState("");
    const [commentMessage, setCommentMessage] = useState("");
    const [commentLoading, setCommentLoading] = useState(false);

    const [deleteMessage, setDeleteMessage] = useState("");

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const currentUserId = user?._id || user?.id;

    const fetchBlog = async () => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/blogs/${id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Blog not found");
            }

            setBlog(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlog();
    }, [id]);

    // Add Comment
    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!commentText.trim()) {
            setCommentMessage("Please enter a comment.");
            return;
        }

        try {
            setCommentLoading(true);
            setCommentMessage("");

            const response = await fetch(
                `http://localhost:5000/api/blogs/${id}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        text: commentText
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to add comment");
            }

            setCommentText("");
            setCommentMessage("Comment added successfully!");

            await fetchBlog();

        } catch (err) {
            setCommentMessage(err.message);
        } finally {
            setCommentLoading(false);
        }
    };

    // Delete Own Comment
    const handleDeleteComment = async (commentId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this comment?"
        );

        if (!confirmDelete) return;

        try {
            setDeleteMessage("");

            const response = await fetch(
                `http://localhost:5000/api/blogs/${id}/comments/${commentId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete comment");
            }

            setDeleteMessage("Comment deleted successfully!");

            await fetchBlog();

        } catch (err) {
            setDeleteMessage(err.message);
        }
    };

    if (loading) {
        return (
            <div className="blog-status">
                <h2>Loading blog...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="blog-status">
                <h2>{error}</h2>
                <Link to="/" className="back-link">
                    ← Back to Blogs
                </Link>
            </div>
        );
    }

    return (
        <div className="blog-details-container">

            <div className="details-navigation">
                <Link to="/" className="back-link">
                    ← Back to Blogs
                </Link>
            </div>

            <article className="blog-details-card">

                <div className="details-header">

                    <span className="details-category">
                        {blog.category}
                    </span>

                    <h1 className="details-title">
                        {blog.title}
                    </h1>

                    <div className="details-meta">
                        <span>
                            By <strong>{blog.author?.name || "Unknown"}</strong>
                        </span>

                        <span className="meta-divider">|</span>

                        <span>
                            Published:{" "}
                            {new Date(blog.createdAt).toLocaleDateString()}
                        </span>
                    </div>

                </div>

                {blog.image && (
                    <div className="details-image-wrapper">
                        <img
                            src={`http://localhost:5000${blog.image}`}
                            alt={blog.title}
                            className="blog-details-image"
                        />
                    </div>
                )}

                <div
                    className="blog-details-content"
                    dangerouslySetInnerHTML={{
                        __html: blog.content
                    }}
                />

                <div className="details-footer">
                    <Link to="/" className="back-to-home-btn">
                        ← Back to All Blogs
                    </Link>
                </div>

            </article>

            {/* Comments Section */}
            <section className="comments-section">

                <h2>Comments ({blog.comments?.length || 0})</h2>

                {/* Add Comment */}
                <div className="add-comment-box">

                    <h3>Leave a Comment</h3>

                    {token ? (
                        <form onSubmit={handleAddComment}>

                            <textarea
                                className="comment-input"
                                placeholder="Write your comment here..."
                                value={commentText}
                                onChange={(e) =>
                                    setCommentText(e.target.value)
                                }
                                rows="4"
                            />

                            <button
                                type="submit"
                                className="comment-submit-btn"
                                disabled={commentLoading}
                            >
                                {commentLoading
                                    ? "Submitting..."
                                    : "Post Comment"}
                            </button>

                        </form>
                    ) : (
                        <p>
                            Please <Link to="/login">Login</Link> to write a
                            comment.
                        </p>
                    )}

                    {commentMessage && (
                        <p className="comment-message">
                            {commentMessage}
                        </p>
                    )}

                </div>

                {/* Display All Comments */}
                <div className="comments-list">

                    {blog.comments && blog.comments.length > 0 ? (

                        blog.comments.map((comment) => {
                            const commentAuthorId =
                                comment.author?._id || comment.author;

                            const isCommentOwner =
                                currentUserId &&
                                String(currentUserId) ===
                                String(commentAuthorId);

                            return (
                                <div
                                    className="comment-card"
                                    key={comment._id}
                                >

                                    <h4>
                                        {comment.author?.name || "Unknown User"}
                                    </h4>

                                    <p className="comment-date">
                                        {new Date(
                                            comment.createdAt
                                        ).toLocaleString()}
                                    </p>

                                    <p className="comment-text">
                                        {comment.text}
                                    </p>

                                    {isCommentOwner && token && (
                                        <button
                                            className="delete-comment-btn"
                                            onClick={() =>
                                                handleDeleteComment(comment._id)
                                            }
                                        >
                                            Delete Comment
                                        </button>
                                    )}

                                </div>
                            );
                        })

                    ) : (
                        <p className="no-comments">
                            No comments yet. Be the first to comment!
                        </p>
                    )}

                </div>

                {deleteMessage && (
                    <p className="comment-message">
                        {deleteMessage}
                    </p>
                )}

            </section>

        </div>
    );
}

export default BlogDetails;