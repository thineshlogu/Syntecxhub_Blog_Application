import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function BlogList() {
    const [blogs, setBlogs] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All Categories");
    const [currentPage, setCurrentPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteMessage, setDeleteMessage] = useState("");

    const blogsPerPage = 6;

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const fetchBlogs = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                "http://localhost:5000/api/blogs"
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load blogs");
            }

            setBlogs(data);
            setError("");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    // Get Categories Automatically
    const categories = [
        "All Categories",
        ...new Set(
            blogs
                .map((blog) => blog.category)
                .filter(Boolean)
        )
    ];

    // Search and Category Filter
    const filteredBlogs = blogs.filter((blog) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            blog.title?.toLowerCase().includes(search) ||
            blog.category?.toLowerCase().includes(search);

        const matchesCategory =
            selectedCategory === "All Categories" ||
            blog.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Pagination Calculations
    const totalPages = Math.ceil(
        filteredBlogs.length / blogsPerPage
    );

    const startIndex = (currentPage - 1) * blogsPerPage;

    const currentBlogs = filteredBlogs.slice(
        startIndex,
        startIndex + blogsPerPage
    );

    // Delete Blog
    const handleDelete = async (blogId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this blog?"
        );

        if (!confirmDelete) return;

        try {
            setDeleteMessage("");

            const response = await fetch(
                `http://localhost:5000/api/blogs/${blogId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete blog");
            }

            setDeleteMessage("Blog deleted successfully!");

            await fetchBlogs();

            setCurrentPage(1);

        } catch (err) {
            setDeleteMessage(err.message);
        }
    };

    // Change Page
    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);

        document.getElementById("blogs")?.scrollIntoView({
            behavior: "smooth"
        });
    };

    if (loading) {
        return <h2>Loading blogs...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    return (
        <div className="blogs-section">

            <div className="section-heading">
                <p>OUR LATEST ARTICLES</p>
                <h2>Explore Our Blogs</h2>
            </div>

            {/* Search and Category Filter */}

            <div className="blog-filter-container">

                <input
                    type="text"
                    className="blog-search-input"
                    placeholder="Search blogs by title or category..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                />

                <select
                    className="category-filter"
                    value={selectedCategory}
                    onChange={(e) => {
                        setSelectedCategory(e.target.value);
                        setCurrentPage(1);
                    }}
                >
                    {categories.map((category) => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}
                </select>

                {(searchTerm || selectedCategory !== "All Categories") && (
                    <button
                        className="clear-search-btn"
                        onClick={() => {
                            setSearchTerm("");
                            setSelectedCategory("All Categories");
                            setCurrentPage(1);
                        }}
                    >
                        Clear
                    </button>
                )}

            </div>

            {deleteMessage && (
                <p className="auth-success">{deleteMessage}</p>
            )}

            {/* Blog Cards */}

            <div className="blog-container">

                {currentBlogs.length === 0 ? (
                    <p className="no-blogs-message">
                        No blogs found. Try another search or category.
                    </p>
                ) : (

                    currentBlogs.map((blog) => {

                        const isAuthor =
                            user &&
                            blog.author &&
                            String(blog.author._id || blog.author) ===
                            String(user._id || user.id);

                        return (
                            <div className="blog-card" key={blog._id}>

                                <span className="category">
                                    {blog.category}
                                </span>

                                {blog.image && (
                                    <img
                                        src={`http://localhost:5000${blog.image}`}
                                        alt={blog.title}
                                        className="blog-image"
                                    />
                                )}

                                <h3>{blog.title}</h3>

                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: blog.content
                                    }}
                                />

                                <p>
                                    By: {blog.author?.name || "Unknown"}
                                </p>

                                <Link
                                    to={`/blog/${blog._id}`}
                                    className="read-more-btn"
                                >
                                    Read More →
                                </Link>

                                {isAuthor && token && (
                                    <div className="blog-actions">

                                        <Link to={`/edit-blog/${blog._id}`}>
                                            <button className="edit-btn">
                                                Edit
                                            </button>
                                        </Link>

                                        <button
                                            className="delete-btn"
                                            onClick={() =>
                                                handleDelete(blog._id)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </div>
                                )}

                            </div>
                        );
                    })
                )}

            </div>

            {/* Pagination */}

            {totalPages > 1 && (
                <div className="pagination">

                    <button
                        className="pagination-btn"
                        disabled={currentPage === 1}
                        onClick={() => handlePageChange(currentPage - 1)}
                    >
                        Previous
                    </button>

                    {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                    ).map((page) => (
                        <button
                            key={page}
                            className={`pagination-btn ${
                                currentPage === page ? "active-page" : ""
                            }`}
                            onClick={() => handlePageChange(page)}
                        >
                            {page}
                        </button>
                    ))}

                    <button
                        className="pagination-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(currentPage + 1)}
                    >
                        Next
                    </button>

                </div>
            )}

        </div>
    );
}

export default BlogList;