// router/auth_users.js
const express = require('express');
const jwt = require('jsonwebtoken');
const regd_users = express.Router();

let books = require('./booksdb.js'); // { [isbn]: { title, author, reviews?: { [username]: string } } }

// In-memory registered users (shared with general.js)
let users = [];

// Helpers used by general.js and here
const isValid = (username) => typeof username === 'string' && username.trim().length > 0;
const authenticatedUser = (username, password) =>
  users.some((u) => u.username === username && u.password === password);

/**
 * Task 7: Login a registered user
 * POST /customer/login
 * Body: { username, password }
 * On success: set session.authorization = { accessToken, username }
 */
regd_users.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  if (!isValid(username) || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: 'Invalid Login. Check username and password' });
  }

  // Issue JWT (index.js verifies with secret 'access')
  const accessToken = jwt.sign({ username }, 'access', { expiresIn: 60 * 60 });

  // Save to session for later auth on /customer/auth/*
  req.session.authorization = { accessToken, username };

  return res.status(200).json({ message: 'User successfully logged in' });
});

/**
 * Task 8: Add/Modify a book review (authenticated)
 * PUT /customer/auth/review/:isbn?review=Your%20text
 * Review is stored under the session username
 */
regd_users.put('/auth/review/:isbn', (req, res) => {
  const { isbn } = req.params;
  const review = req.query.review;
  const username = req.session?.authorization?.username;

  if (!username) return res.status(403).json({ message: 'User not logged in' });
  if (!review) return res.status(400).json({ message: 'Review query parameter is required' });

  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });

  if (!book.reviews) book.reviews = {};
  const isUpdate = Object.prototype.hasOwnProperty.call(book.reviews, username);

  book.reviews[username] = review;

  return res.status(200).json({
    message: isUpdate ? 'Review updated' : 'Review added',
    reviews: book.reviews,
  });
});

/**
 * Task 9: Delete a book review (authenticated; user can delete only their own review)
 * DELETE /customer/auth/review/:isbn
 */
regd_users.delete('/auth/review/:isbn', (req, res) => {
  const { isbn } = req.params;
  const username = req.session?.authorization?.username;

  if (!username) return res.status(403).json({ message: 'User not logged in' });

  const book = books[isbn];
  if (!book) return res.status(404).json({ message: 'Book not found' });

  if (!book.reviews || !book.reviews[username]) {
    return res.status(404).json({ message: 'No review by this user for the given ISBN' });
  }

  delete book.reviews[username];

  return res.status(200).json({ message: 'Review deleted', reviews: book.reviews });
});

module.exports.authenticated = regd_users;
module.exports.users = users;
