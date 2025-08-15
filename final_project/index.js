// router/general.js
const express = require('express');
const axios = require('axios');
const public_users = express.Router();

const books = require('./booksdb.js');              // { [isbn]: { title, author, reviews? } }
let users = require('./auth_users.js').users;       // shared in-memory users array

// ---------------------- Tasks 1–6 (sync) ----------------------

// Task 1: Get all books
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 2));
});

// Task 2: Get book details by ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  return res.status(200).send(JSON.stringify(book, null, 2));
});

// Task 3: Get books by author
public_users.get('/author/:author', function (req, res) {
  const { author } = req.params;
  const result = [];

  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author && books[isbn].author.toLowerCase() === author.toLowerCase()) {
      result.push({ isbn, ...books[isbn] });
    }
  });

  if (result.length === 0) return res.status(404).json({ message: 'No books by that author' });
  return res.status(200).send(JSON.stringify(result, null, 2));
});

// Task 4: Get books by title
public_users.get('/title/:title', function (req, res) {
  const { title } = req.params;
  const result = [];

  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title && books[isbn].title.toLowerCase() === title.toLowerCase()) {
      result.push({ isbn, ...books[isbn] });
    }
  });

  if (result.length === 0) return res.status(404).json({ message: 'No books by that title' });
  return res.status(200).send(JSON.stringify(result, null, 2));
});

// Task 5: Get reviews by ISBN
public_users.get('/review/:isbn', function (req, res) {
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });
  const reviews = book.reviews || {};
  return res.status(200).send(JSON.stringify(reviews, null, 2));
});

// Task 6: Register a new user
public_users.post('/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ message: 'Username and password are required' });

  const exists = users.some((u) => u.username === username);
  if (exists) return res.status(409).json({ message: 'User already exists!' });

  users.push({ username, password });
  return res.status(200).json({ message: 'User successfully registered. You can now login.' });
});


// ---------------------- Tasks 10–13 (async/await + Axios) ----------------------
// Helper to build a base URL that matches the current request host/port
function baseUrl(req) {
  return `${req.protocol}://${req.get('host')}`;
}

// Task 10: Get all books (async)
public_users.get('/async/books', async (req, res) => {
  try {
    const resp = await axios.get(`${baseUrl(req)}/`);
    return res.status(200).send(JSON.stringify(resp.data, null, 2));
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch books', error: err.message });
  }
});

// Task 11: Get book by ISBN (async)
public_users.get('/async/isbn/:isbn', async (req, res) => {
  try {
    const { isbn } = req.params;
    const resp = await axios.get(`${baseUrl(req)}/isbn/${isbn}`);
    return res.status(200).send(JSON.stringify(resp.data, null, 2));
  } catch (err) {
    const status = err.response?.status || 500;
    return res.status(status).json({ message: 'Failed to fetch book by ISBN' });
  }
});

// Task 12: Get books by author (async)
public_users.get('/async/author/:author', async (req, res) => {
  try {
    const { author } = req.params;
    const resp = await axios.get(`${baseUrl(req)}/author/${encodeURIComponent(author)}`);
    return res.status(200).send(JSON.stringify(resp.data, null, 2));
  } catch (err) {
    const status = err.response?.status || 500;
    return res.status(status).json({ message: 'Failed to fetch books by author' });
  }
});

// Task 13: Get books by title (async)
public_users.get('/async/title/:title', async (req, res) => {
  try {
    const { title } = req.params;
    const resp = await axios.get(`${baseUrl(req)}/title/${encodeURIComponent(title)}`);
    return res.status(200).send(JSON.stringify(resp.data, null, 2));
  } catch (err) {
    const status = err.response?.status || 500;
    return res.status(status).json({ message: 'Failed to fetch books by title' });
  }
});

module.exports.general = public_users;
