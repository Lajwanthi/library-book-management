// --------------------
// Library Book Management Backend
// --------------------

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// --------------------
// 1️⃣ Connect to MongoDB
// --------------------
mongoose
  .connect(
    "mongodb+srv://queenmotivational5_db_user:p2Wy699gtSr9hjEM@cluster0.qxiryxg.mongodb.net/libraryDB?appName=Cluster0"
  )
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch(err => console.log("❌ MongoDB Error:", err.message));

// --------------------
// 2️⃣ Book Schema
// --------------------
const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  publishedYear: { type: Number, required: true },
  availableCopies: { type: Number, required: true, min: 0 }
});

const Book = mongoose.model("Book", bookSchema);

// --------------------
// 3️⃣ Seed 7 Books
// --------------------
const seedBooks = async () => {
  const count = await Book.countDocuments();
  if (count === 0) {
    await Book.insertMany([
      { title: "Book A", author: "Author 1", category: "Fiction", publishedYear: 2018, availableCopies: 5 },
      { title: "Book B", author: "Author 2", category: "Science", publishedYear: 2020, availableCopies: 3 },
      { title: "Book C", author: "Author 3", category: "History", publishedYear: 2012, availableCopies: 2 },
      { title: "Book D", author: "Author 4", category: "Fiction", publishedYear: 2016, availableCopies: 4 },
      { title: "Book E", author: "Author 5", category: "Science", publishedYear: 2019, availableCopies: 6 },
      { title: "Book F", author: "Author 6", category: "Technology", publishedYear: 2021, availableCopies: 7 },
      { title: "Book G", author: "Author 7", category: "History", publishedYear: 2015, availableCopies: 1 },
    ]);
    console.log("✅ 7 books inserted");
  }
};
seedBooks();

// --------------------
// 4️⃣ Routes
// --------------------

// Test Route
app.get("/", (req, res) => {
  res.send("Backend is running");
});

// Read All Books
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

// Get Books by Category
app.get("/books/category/:category", async (req, res) => {
  const category = req.params.category;
  const books = await Book.find({ category });
  if (!books.length) return res.status(404).json({ error: "No books found in this category" });
  res.json(books);
});

// Get Books published after 2015
app.get("/books/after2015", async (req, res) => {
  const books = await Book.find({ publishedYear: { $gt: 2015 } });
  res.json(books);
});

// Update Copies (+/-)
app.put("/books/:id/copies", async (req, res) => {
  const { id } = req.params;
  const { change } = req.body; // e.g., { "change": 2 } or { "change": -1 }
  const book = await Book.findById(id);
  if (!book) return res.status(404).json({ error: "Book not found" });

  book.availableCopies += change;
  if (book.availableCopies < 0) return res.status(400).json({ error: "Invalid update, copies cannot be negative" });

  await book.save();
  res.json(book);
});

// Update Category
app.put("/books/:id/category", async (req, res) => {
  const { id } = req.params;
  const { category } = req.body;
  const book = await Book.findById(id);
  if (!book) return res.status(404).json({ error: "Book not found" });

  book.category = category;
  await book.save();
  res.json(book);
});

// Delete Book if availableCopies = 0
app.delete("/books/:id", async (req, res) => {
  const { id } = req.params;
  const book = await Book.findById(id);
  if (!book) return res.status(404).json({ error: "Book not found" });

  if (book.availableCopies > 0) return res.status(400).json({ error: "Cannot delete book with copies > 0" });

  await Book.findByIdAndDelete(id);
  res.json({ message: "Book deleted successfully" });
});

// --------------------
// 5️⃣ Start Server
// --------------------
app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});
