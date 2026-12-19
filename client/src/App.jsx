import { Link, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import BlogList from "./pages/BlogList";
import CreateBlog from "./pages/CreateBlog";
import EditBlog from "./pages/EditBlog";
import BlogDetails from "./pages/BlogDetails";

import "./App.css";

function Home() {
    const token = localStorage.getItem("token");

    return (
        <div className="app">

            {/* Navigation Bar */}
            <header className="navbar">

                <h2 className="logo">MyBlog</h2>

                <nav>
                    <Link to="/">Home</Link>
                    <a href="#blogs">Blogs</a>
                    <a href="#about">About</a>
                </nav>

                <div className="nav-buttons">

                    {token ? (
                        <Link to="/create-blog">
                            <button className="register-btn">
                                Create Blog
                            </button>
                        </Link>
                    ) : (
                        <>
                            <Link to="/login">
                                <button className="login-btn">
                                    Login
                                </button>
                            </Link>

                            <Link to="/register">
                                <button className="register-btn">
                                    Register
                                </button>
                            </Link>
                        </>
                    )}

                </div>

            </header>

            {/* Hero Section */}
            <section className="hero">

                <div className="hero-content">

                    <p className="welcome">
                        WELCOME TO MY BLOG
                    </p>

                    <h1>
                        Share Your Stories.
                        <br />
                        Inspire The World.
                    </h1>

                    <p>
                        Discover interesting articles, share your knowledge,
                        and express your ideas with the world.
                    </p>

                    <a href="#blogs">
                        <button className="explore-btn">
                            Explore Blogs
                        </button>
                    </a>

                </div>

            </section>

            {/* Blog Section */}
            <div id="blogs">
                <BlogList />
            </div>

            {/* Footer */}
            <footer id="about">

                <h2>MyBlog</h2>

                <p>
                    Share your ideas. Inspire the world.
                </p>

                <p>
                    © 2026 MyBlog. All Rights Reserved.
                </p>

            </footer>

        </div>
    );
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/create-blog" element={<CreateBlog />} />
            <Route path="/edit-blog/:id" element={<EditBlog />} />
            <Route path="/blog/:id" element={<BlogDetails />} />
        </Routes>
    );
}

export default App;