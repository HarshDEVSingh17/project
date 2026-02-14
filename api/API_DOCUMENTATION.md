db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)



Nice topic 👍 Let’s build a **simple Blog project** and *cover all the SQL concepts you listed* (CRUD, relationships, joins, indexes, transactions, normalization).
I’ll keep it **practical + beginner-friendly**, using **PostgreSQL/MySQL compatible SQL**.

---

# 📝 Simple Blog Project (SQL)

## 📌 Entities (Tables)

We’ll create:

1. **users** – blog authors
2. **posts** – blog posts
3. **comments** – comments on posts
4. **tags** – post tags
5. **post_tags** – many-to-many relation

---

## 1️⃣ Database

```sql
CREATE DATABASE blog_db;
USE blog_db;   -- MySQL
-- or \c blog_db;  -- PostgreSQL
```

---

## 2️⃣ Tables (Normalized – 3NF)

### 👤 users (One-to-Many with posts)

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 📝 posts

```sql
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

👉 **Relationship:**

* One user ➜ many posts (One-to-Many)

---

### 💬 comments

```sql
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    post_id INT NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id)
);
```

👉 **Relationship:**

* One post ➜ many comments

---

### 🏷️ tags

```sql
CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);
```

---

### 🔗 post_tags (Many-to-Many)

```sql
CREATE TABLE post_tags (
    post_id INT,
    tag_id INT,
    PRIMARY KEY (post_id, tag_id),
    FOREIGN KEY (post_id) REFERENCES posts(id),
    FOREIGN KEY (tag_id) REFERENCES tags(id)
);
```

👉 **Relationship:**

* One post ➜ many tags
* One tag ➜ many posts

---

## 3️⃣ CRUD Operations

### ✅ CREATE

```sql
INSERT INTO users (name, email)
VALUES ('Gopal', 'gopal@gmail.com');

INSERT INTO posts (user_id, title, content)
VALUES (1, 'My First Blog', 'This is my first blog post');
```

---

### 📖 READ

```sql
SELECT * FROM users;

SELECT * FROM posts WHERE user_id = 1;
```

---

### ✏️ UPDATE

```sql
UPDATE posts
SET title = 'Updated Blog Title'
WHERE id = 1;
```

---

### ❌ DELETE

```sql
DELETE FROM comments WHERE id = 3;
```

---

## 4️⃣ JOINS

### 🔹 INNER JOIN (posts + users)

```sql
SELECT u.name, p.title
FROM users u
INNER JOIN posts p ON u.id = p.user_id;
```

---

### 🔹 LEFT JOIN (users even without posts)

```sql
SELECT u.name, p.title
FROM users u
LEFT JOIN posts p ON u.id = p.user_id;
```

---

### 🔹 RIGHT JOIN

```sql
SELECT u.name, p.title
FROM users u
RIGHT JOIN posts p ON u.id = p.user_id;
```

---

### 🔹 FULL OUTER JOIN (PostgreSQL)

```sql
SELECT u.name, p.title
FROM users u
FULL OUTER JOIN posts p ON u.id = p.user_id;
```

---

## 5️⃣ Indexes (Performance)

```sql
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_post_user ON posts(user_id);
```

✔ Faster search
✔ Used automatically by DB

---

## 6️⃣ Transactions & ACID

```sql
BEGIN;

INSERT INTO posts (user_id, title, content)
VALUES (1, 'Transaction Post', 'Safe insert');

INSERT INTO comments (post_id, comment)
VALUES (999, 'This will fail');

ROLLBACK;
```

👉 Ensures **Atomicity**
Either everything succeeds or nothing.

---

## 7️⃣ Normalization (Why this design?)

### ✔ 1NF

* Atomic columns (no comma-separated values)

### ✔ 2NF

* No partial dependency
* post depends fully on post.id

### ✔ 3NF

* No transitive dependency
* user email stored only in `users`, not in `posts`

---

## 8️⃣ Real-World Query (Most common 🔥)

```sql
SELECT p.title, u.name AS author, COUNT(c.id) AS total_comments
FROM posts p
JOIN users u ON u.id = p.user_id
LEFT JOIN comments c ON c.post_id = p.id
GROUP BY p.id, u.name;
```

---

## 📌 What you learned

✅ CRUD
✅ Relationships (1-1, 1-M, M-M)
✅ Joins
✅ Indexes
✅ Transactions
✅ Normalization

---

If you want next:

* 🔹 **Blog ER diagram**
* 🔹 **Backend API (Node + Express + SQL)**
* 🔹 **Advanced queries (pagination, search)**

Just tell me 😄
