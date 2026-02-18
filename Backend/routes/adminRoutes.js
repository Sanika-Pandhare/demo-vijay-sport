const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");

/* ========================
   Multer Setup
======================== */
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/* ========================
   ADMIN LOGIN
======================== */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM admins WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).json(err);
      if (results.length === 0)
        return res.status(401).json({ message: "Invalid Email" });

      const admin = results[0];
      const isMatch = await bcrypt.compare(password, admin.password);

      if (!isMatch)
        return res.status(401).json({ message: "Invalid Password" });

      const token = jwt.sign(
        { id: admin.id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({ token });
    }
  );
});

/* ========================
   ADD PRODUCT
======================== */
router.post(
  "/add-product",
  authMiddleware,
  upload.single("image"),
  (req, res) => {
    const { name, price } = req.body;
    const image = req.file.filename;

    db.query(
      "INSERT INTO products (name, price, image) VALUES (?, ?, ?)",
      [name, price, image],
      (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Product Added" });
      }
    );
  }
);

/* ========================
   DELETE PRODUCT
======================== */
router.delete("/delete-product/:id", authMiddleware, (req, res) => {
  db.query(
    "DELETE FROM products WHERE id = ?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product Deleted" });
    }
  );
});

/* ========================
   GET ALL PRODUCTS
======================== */
router.get("/products", authMiddleware, (req, res) => {
  db.query("SELECT * FROM products", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

module.exports = router;
