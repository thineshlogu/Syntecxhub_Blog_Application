const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    createBlog,
    getAllBlogs,
    getSingleBlog,
    updateBlog,
    deleteBlog,
    addComment,
    deleteComment
} = require("../controllers/blogController");

console.log("BLOG ROUTES FILE LOADED");

// Get All Blogs
router.get("/", getAllBlogs);

// Get Single Blog
router.get("/:id", getSingleBlog);

// Create Blog
router.post(
    "/",
    protect,
    upload.single("image"),
    (req, res, next) => {
        console.log("========== IMAGE UPLOAD DEBUG ==========");
        console.log("Request Body:", req.body);
        console.log("Uploaded File:", req.file);
        console.log("=========================================");
        next();
    },
    createBlog
);

// Update Blog
router.put("/:id", protect, upload.single("image"), updateBlog);

// Delete Blog
router.delete("/:id", protect, deleteBlog);

// Add Comment
router.post("/:id/comments", protect, addComment);

// Delete Own Comment
router.delete("/:id/comments/:commentId", protect, deleteComment);

module.exports = router;