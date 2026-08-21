const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Post = require("./models/Post");
const Comment = require("./models/Comment");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 5000;

const JWT_SECRET =
  process.env.JWT_SECRET || "blog_secret_2026";


// =========================
// DATABASE
// =========================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error(
      "MongoDB connection error:",
      error.message
    );
  });


// =========================
// AUTH MIDDLEWARE
// =========================

function authMiddleware(
  req,
  res,
  next
) {

  const authHeader =
    req.headers.authorization;

  if (
    !authHeader ||
    !authHeader.startsWith("Bearer ")
  ) {

    return res.status(401).json({
      message:
        "Authentication required"
    });

  }

  const token =
    authHeader.split(" ")[1];

  try {

    const decoded =
      jwt.verify(
        token,
        JWT_SECRET
      );

    req.userId =
      decoded.userId;

    next();

  } catch (error) {

    return res.status(401).json({
      message:
        "Invalid or expired token"
    });

  }

}


// =========================
// REGISTER
// =========================

app.post(
  "/api/register",
  async (req, res) => {

    try {

      const {
        name,
        email,
        password
      } = req.body;


      if (
        !name ||
        !email ||
        !password
      ) {

        return res.status(400).json({
          message:
            "Name, email and password are required"
        });

      }


      if (password.length < 6) {

        return res.status(400).json({
          message:
            "Password must be at least 6 characters"
        });

      }


      const existingUser =
        await User.findOne({
          email
        });


      if (existingUser) {

        return res.status(400).json({
          message:
            "Email already registered"
        });

      }


      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );


      const user =
        await User.create({

          name,

          email,

          password:
            hashedPassword

        });


      res.status(201).json({

        message:
          "Registration successful",

        user: {
          id: user._id,
          name: user.name,
          email: user.email
        }

      });


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Registration failed"
      });

    }

  }
);


// =========================
// LOGIN
// =========================

app.post(
  "/api/login",
  async (req, res) => {

    try {

      const {
        email,
        password
      } = req.body;


      const user =
        await User.findOne({
          email
        });


      if (!user) {

        return res.status(401).json({
          message:
            "Invalid email or password"
        });

      }


      const passwordMatch =
        await bcrypt.compare(
          password,
          user.password
        );


      if (!passwordMatch) {

        return res.status(401).json({
          message:
            "Invalid email or password"
        });

      }


      const token =
        jwt.sign(
          {
            userId:
              user._id.toString()
          },

          JWT_SECRET,

          {
            expiresIn:
              "7d"
          }
        );


      res.json({

        message:
          "Login successful",

        token,

        user: {
          id: user._id,
          name: user.name,
          email: user.email
        }

      });


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Login failed"
      });

    }

  }
);


// =========================
// GET ALL POSTS
// =========================

app.get(
  "/api/posts",
  async (req, res) => {

    try {

      const posts =
        await Post.find()
          .populate(
            "author",
            "name email"
          )
          .sort({
            createdAt: -1
          });


      res.json(posts);


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Failed to load posts"
      });

    }

  }
);


// =========================
// GET SINGLE POST
// =========================

app.get(
  "/api/posts/:id",
  async (req, res) => {

    try {

      const post =
        await Post.findById(
          req.params.id
        )
        .populate(
          "author",
          "name email"
        );


      if (!post) {

        return res.status(404).json({
          message:
            "Post not found"
        });

      }


      res.json(post);


    } catch (error) {

      res.status(500).json({
        message:
          "Failed to load post"
      });

    }

  }
);


// =========================
// CREATE POST
// =========================

app.post(
  "/api/posts",
  authMiddleware,
  async (req, res) => {

    try {

      const {
        title,
        content,
        image
      } = req.body;


      if (
        !title ||
        !content
      ) {

        return res.status(400).json({
          message:
            "Title and content are required"
        });

      }


      const post =
        await Post.create({

          title,

          content,

          image:
            image || "",

          author:
            req.userId

        });


      const populatedPost =
        await Post.findById(
          post._id
        )
        .populate(
          "author",
          "name email"
        );


      res.status(201).json(
        populatedPost
      );


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Failed to create post"
      });

    }

  }
);


// =========================
// UPDATE POST
// =========================

app.put(
  "/api/posts/:id",
  authMiddleware,
  async (req, res) => {

    try {

      const post =
        await Post.findById(
          req.params.id
        );


      if (!post) {

        return res.status(404).json({
          message:
            "Post not found"
        });

      }


      if (
        post.author.toString() !==
        req.userId
      ) {

        return res.status(403).json({
          message:
            "You can edit only your own post"
        });

      }


      const {
        title,
        content,
        image
      } = req.body;


      post.title =
        title || post.title;

      post.content =
        content || post.content;

      post.image =
        image ?? post.image;


      await post.save();


      const updatedPost =
        await Post.findById(
          post._id
        )
        .populate(
          "author",
          "name email"
        );


      res.json(
        updatedPost
      );


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Failed to update post"
      });

    }

  }
);


// =========================
// DELETE POST
// =========================

app.delete(
  "/api/posts/:id",
  authMiddleware,
  async (req, res) => {

    try {

      const post =
        await Post.findById(
          req.params.id
        );


      if (!post) {

        return res.status(404).json({
          message:
            "Post not found"
        });

      }


      if (
        post.author.toString() !==
        req.userId
      ) {

        return res.status(403).json({
          message:
            "You can delete only your own post"
        });

      }


      await Comment.deleteMany({
        post:
          post._id
      });


      await Post.findByIdAndDelete(
        post._id
      );


      res.json({
        message:
          "Post deleted successfully"
      });


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Failed to delete post"
      });

    }

  }
);


// =========================
// GET COMMENTS
// =========================

app.get(
  "/api/posts/:postId/comments",
  async (req, res) => {

    try {

      const comments =
        await Comment.find({
          post:
            req.params.postId
        })
        .populate(
          "author",
          "name email"
        )
        .sort({
          createdAt: -1
        });


      res.json(comments);


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Failed to load comments"
      });

    }

  }
);


// =========================
// ADD COMMENT
// =========================

app.post(
  "/api/posts/:postId/comments",
  authMiddleware,
  async (req, res) => {

    try {

      const {
        text
      } = req.body;


      if (!text) {

        return res.status(400).json({
          message:
            "Comment cannot be empty"
        });

      }


      const post =
        await Post.findById(
          req.params.postId
        );


      if (!post) {

        return res.status(404).json({
          message:
            "Post not found"
        });

      }


      const comment =
        await Comment.create({

          post:
            req.params.postId,

          author:
            req.userId,

          text

        });


      const populatedComment =
        await Comment.findById(
          comment._id
        )
        .populate(
          "author",
          "name email"
        );


      res.status(201).json(
        populatedComment
      );


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Failed to add comment"
      });

    }

  }
);


// =========================
// DELETE COMMENT
// =========================

app.delete(
  "/api/comments/:id",
  authMiddleware,
  async (req, res) => {

    try {

      const comment =
        await Comment.findById(
          req.params.id
        );


      if (!comment) {

        return res.status(404).json({
          message:
            "Comment not found"
        });

      }


      if (
        comment.author.toString() !==
        req.userId
      ) {

        return res.status(403).json({
          message:
            "You can delete only your own comment"
        });

      }


      await Comment.findByIdAndDelete(
        comment._id
      );


      res.json({
        message:
          "Comment deleted successfully"
      });


    } catch (error) {

      console.error(error);

      res.status(500).json({
        message:
          "Failed to delete comment"
      });

    }

  }
);


// =========================
// HEALTH CHECK
// =========================

app.get(
  "/api",
  (req, res) => {

    res.json({
      message:
        "Blog Platform API is running"
    });

  }
);