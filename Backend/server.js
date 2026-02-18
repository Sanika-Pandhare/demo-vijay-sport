import express from "express";
import cors from "cors";
import { db } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

/* GET all products */
app.get("/api/products", (req, res) => {
  db.query("SELECT * FROM products", (err, data) => {
    if (err) return res.json(err);
    return res.json(data);
  });
});

/* ADD product */
app.post("/api/products", (req, res) => {
  const q =
    "INSERT INTO products (`name`,`price`,`image`,`category`) VALUES (?)";

  const values = [
    req.body.name,
    req.body.price,
    req.body.image,
    req.body.category
  ];

  db.query(q, [values], (err, data) => {
    if (err) return res.json(err);
    return res.json("Product added");
  });
});

/* DELETE product */
app.delete("/api/products/:id", (req, res) => {
  const productId = req.params.id;
  const q = "DELETE FROM products WHERE id = ?";

  db.query(q, [productId], (err, data) => {
    if (err) return res.json(err);
    return res.json("Product deleted");
  });
});

app.listen(8800, () => {
  console.log("Backend running on port 8800");
});
