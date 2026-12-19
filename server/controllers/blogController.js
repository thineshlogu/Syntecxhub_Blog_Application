const Blog = require("../models/Blog");

// Create Blog
const createBlog = async (req, res) => {
    try {
        const { title, content, category } = req.body || {};

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const image = req.file
            ? `/uploads/${req.file.filename}`
            : "";

        const blog = await Blog.create({
            title,
            content,
            category: category || "General",
            image,
            author: req.user._id
        });

        res.status(201).json({
            message: "Blog created successfully",
            blog
        });

    } catch (error) {
        console.error("Create Blog Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// Get All Blogs
const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find()
            .populate("author", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(blogs);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Single Blog
const getSingleBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate("author", "name email")
            .populate("comments.author", "name email");

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        res.status(200).json(blog);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Blog
const updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        if (blog.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You are not allowed to edit this blog"
            });
        }

        const { title, content, category } = req.body || {};

        blog.title = title ?? blog.title;
        blog.content = content ?? blog.content;
        blog.category = category ?? blog.category;

        if (req.file) {
            blog.image = `/uploads/${req.file.filename}`;
        }

        const updatedBlog = await blog.save();

        res.status(200).json({
            message: "Blog updated successfully",
            blog: updatedBlog
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Blog
const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        if (blog.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You are not allowed to delete this blog"
            });
        }

        await blog.deleteOne();

        res.status(200).json({
            message: "Blog deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add Comment
const addComment = async (req, res) => {
    try {
        const { text } = req.body || {};

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        blog.comments.push({
            text: text.trim(),
            author: req.user._id
        });

        await blog.save();
        await blog.populate("comments.author", "name email");

        res.status(201).json({
            message: "Comment added successfully",
            comments: blog.comments
        });

    } catch (error) {
        console.error("Add Comment Error:", error);
        res.status(500).json({
            message: error.message
        });
    }
};

// Delete Own Comment
const deleteComment = async (req, res) => {
    try {
        const { id, commentId } = req.params;

        const blog = await Blog.findById(id);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        const comment = blog.comments.id(commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        if (
            comment.author.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "You can only delete your own comments"
            });
        }

        blog.comments.pull(commentId);

        await blog.save();

        res.status(200).json({
            message: "Comment deleted successfully"
        });

    } catch (error) {
        console.error("Delete Comment Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createBlog,
    getAllBlogs,
    getSingleBlog,
    updateBlog,
    deleteBlog,
    addComment,
    deleteComment
};