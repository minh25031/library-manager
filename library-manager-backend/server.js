const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const app = express();
const JWT_SECRET = 'LIBRARY_MANAGER_SECRET';
const port = 5000;
// 👉 Nếu port frontend của học viên khác 5173 hãy đổi lại thành port phù hợp
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
// Dữ liệu mẫu
let users = [{ email: "admin@library.com", password: "admin123", id: "1", name: "Admin" },
 { email: "user@library.com", password: "user123", id: "2", name: "User" },
];
let books = [
 {
 id: "1",
 title: "JavaScript: The Good Parts",
 author: "Douglas Crockford",
 category: "programming",
 status: "available",
 isbn: "978-0596517748",
 publishedYear: 2008,
 createdAt: new Date().toISOString()
 },
 {
 id: "2",
 title: "Clean Code",
 author: "Robert C. Martin",
 category: "programming",
 status: "borrowed",
 isbn: "978-0132350884",
 publishedYear: 2008,
 createdAt: new Date().toISOString()
 },
 {
 id: "3",
 title: "Tôi Thấy Hoa Vàng Trên Cỏ Xanh",
 author: "Nguyễn Nhật Ánh",
 category: "literature",
 status: "available",
 isbn: "978-6043341045",
 publishedYear: 2010,
 createdAt: new Date().toISOString()
 },
];
let borrowRecords = [
 {
 id: "1",
 bookId: "2",
 userEmail: "user@library.com",
 borrowedAt: new Date().toISOString(),
 returnedAt: null,
 dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
 status: "active"
 },
];
// Middleware xác thực JWT
const authenticateJWT = (req, res, next) => {
 const token = req.headers.authorization?.split(' ')[1];
 if (!token) return res.status(401).json({ message: 'Không có token' });
 jwt.verify(token, JWT_SECRET, (err, user) => {
 if (err) return res.status(403).json({ message: 'Token không hợp lệ' });
 req.user = user;
 next();
 });
};
// API Xác thực
app.post('/api/signup', (req, res) => {
 const { email, password, name } = req.body;
 if (!email || !password || !name) {
 return res.status(400).json({ message: 'Email, password và tên là bắt buộc' });
 }
 if (users.find((u) => u.email === email)) {
 return res.status(409).json({ message: 'Email đã tồn tại' });
 }
 const newUser = {
 email,
 password,
 name,
 id: Date.now().toString(),
 };
 users.push(newUser);
 res.status(201).json({ message: 'Đăng ký thành công' });
});
app.post('/api/login', (req, res) => {
 const { email, password } = req.body;
 if (!email || !password) {
 return res.status(400).json({ message: 'Email và password là bắt buộc' });
 }
 const user = users.find((u) => u.email === email && u.password === password);
 if (!user) return res.status(401).json({ message: 'Thông tin đăng nhập sai' });
 const token = jwt.sign({ email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '30m' });
 res.json({ accessToken: token });
});
// API Lấy danh sách users (dùng cho hiển thị người mượn)
app.get('/api/users', authenticateJWT, (req, res) => {
 const userList = users.map(({ id, email, name }) => ({ id, email, name }));
 res.json(userList);
});
// API Sách
app.get('/api/books', authenticateJWT, (req, res) => res.json(books));
app.get('/api/books/:id', authenticateJWT, (req, res) => {
 const book = books.find((b) => b.id === req.params.id);
 if (book) res.json(book);
 else res.status(404).json({ message: 'Không tìm thấy sách' });
});
app.post('/api/books', authenticateJWT, (req, res) => {
 const { title, author, category, isbn, publishedYear } = req.body;
 if (!title || !author || !category) {
 return res.status(400).json({ message: 'Tiêu đề, tác giả và danh mục là bắt buộc' });
 }
 const newBook = {
 id: Date.now().toString(),
 title,
 author,
 category,
 status: 'available',
 isbn: isbn || '',
 publishedYear: publishedYear || new Date().getFullYear(),
 createdAt: new Date().toISOString(),
 };
  books.push(newBook);
 res.status(201).json(newBook);
});
app.patch('/api/books/:id', authenticateJWT, (req, res) => {
 const id = req.params.id;
 const bookIndex = books.findIndex((book) => book.id === id);
 if (bookIndex > -1) {
 books[bookIndex] = { ...books[bookIndex], ...req.body };
 res.json(books[bookIndex]);
 } else {
 res.status(404).json({ message: 'Không tìm thấy sách' });
 }
});
app.delete('/api/books/:id', authenticateJWT, (req, res) => {
 const { id } = req.params;
 const bookToDelete = books.find(book => book.id === id);
 if (!bookToDelete) {
 return res.status(404).json({ message: 'Không tìm thấy sách' });
 }
 if (bookToDelete.status !== 'available') {
 return res.status(400).json({ message: 'Chỉ có thể xóa sách có trạng thái "Có sẵn".' });
 }
 books = books.filter((book) => book.id !== id);
 res.status(204).send();
});
// API Mượn sách
app.get('/api/borrow-records', authenticateJWT, (req, res) => {
 const bookId = req.query.bookId;
 const userEmail = req.query.userEmail || req.user.email; // Mặc định lấy của user hiện tại
 let filteredRecords = borrowRecords;
 if (bookId) {
 filteredRecords = filteredRecords.filter((r) => r.bookId === bookId);
 }
 if (userEmail) {
 filteredRecords = filteredRecords.filter((r) => r.userEmail === userEmail);
 }
 // Thêm thông tin sách vào record
 const recordsWithBookInfo = filteredRecords.map(record => {
 const book = books.find(b => b.id === record.bookId);
 return {
 ...record,
 bookTitle: book ? book.title : 'Unknown',
 bookAuthor: book ? book.author : 'Unknown'
 };
 });
 res.json(recordsWithBookInfo);
});
app.post('/api/borrow-records', authenticateJWT, (req, res) => {
 const { bookId } = req.body;
 if (!bookId) { return res.status(400).json({ message: 'BookId là bắt buộc' });
 }
 const book = books.find((b) => b.id === bookId);
 if (!book) {
 return res.status(404).json({ message: 'Không tìm thấy sách' });
 }
 if (book.status !== 'available') {
 return res.status(400).json({ message: 'Sách không có sẵn để mượn' });
 }
 // Kiểm tra user đã mượn sách này chưa trả
 const existingRecord = borrowRecords.find(
 (r) => r.bookId === bookId && r.userEmail === req.user.email && r.status === 'active'
 );
 if (existingRecord) {
 return res.status(400).json({ message: 'Bạn đã mượn sách này rồi' });
 }
 const newBorrowRecord = {
 id: Date.now().toString(),
 bookId,
 userEmail: req.user.email,
 borrowedAt: new Date().toISOString(),
 returnedAt: null,
 dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days
 status: 'active'
 };
 borrowRecords.push(newBorrowRecord);
 // Cập nhật trạng thái sách
 const bookIndex = books.findIndex((b) => b.id === bookId);
 books[bookIndex].status = 'borrowed';
 res.status(201).json(newBorrowRecord);
});
app.patch('/api/borrow-records/:id/return', authenticateJWT, (req, res) => {
 const { id } = req.params;
 const recordIndex = borrowRecords.findIndex(
 (record) => record.id === id && record.userEmail === req.user.email && record.status === 'active'
 );
 if (recordIndex === -1) {
 return res.status(404).json({ message: 'Không tìm thấy phiên mượn' });
 }
 borrowRecords[recordIndex].returnedAt = new Date().toISOString();
 borrowRecords[recordIndex].status = 'returned';
 // Cập nhật trạng thái sách về available
 const bookIndex = books.findIndex((b) => b.id === borrowRecords[recordIndex].bookId);
 if (bookIndex > -1) {
 books[bookIndex].status = 'available';
 }
 res.json(borrowRecords[recordIndex]);
});
app.listen(port, () => console.log(`Server chạy tại http://localhost:${port}`));