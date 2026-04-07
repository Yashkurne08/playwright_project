/*const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

let users = [
  { id: 1, name: "Alice", email: "alice@gmail.com", age: 25 },
  { id: 2, name: "Bob",   email: "bob@gmail.com",   age: 30 },
];
let nextId = 3;

// GET ALL
app.get('/users', (req, res) => {
  res.status(200).json({ success: true, count: users.length, data: users });
});

// GET ONE
app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.status(200).json({ success: true, data: user });
});

// POST
app.post('/users', (req, res) => {
  const { name, email, age } = req.body;
  if (!name || !email || !age) return res.status(400).json({ success: false, message: "All fields required" });
  const newUser = { id: nextId++, name, email, age };
  users.push(newUser);
  res.status(201).json({ success: true, message: "User created", data: newUser });
});

// PUT
app.put('/users/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });
  const { name, email, age } = req.body;
  if (name !== undefined) users[index].name = name;
  if (email !== undefined) users[index].email = email;
  if (age !== undefined) users[index].age = age;
  res.status(200).json({ success: true, message: "User updated", data: users[index] });
});

// PATCH ✅ THIS IS THE ONE YOU NEED
app.patch('/users/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });
  const { name, email, age } = req.body;
  if (name !== undefined) users[index].name = name;
  if (email !== undefined) users[index].email = email;
  if (age !== undefined) users[index].age = age;
  res.status(200).json({ success: true, message: "User partially updated", data: users[index] });
});

// DELETE
app.delete('/users/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });
  const deleted = users.splice(index, 1);
  res.status(200).json({ success: true, message: "User deleted", data: deleted[0] });
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
*/






/*const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;
const DB_FILE = './database.json';

app.use(express.json());

const readDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], nextId: 1 }));
  }
  return JSON.parse(fs.readFileSync(DB_FILE));
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

const validateUserData = (name, email, age, isRequired = true) => {
  const errors = [];

  if (isRequired && !name) {
    errors.push("name is required");
  } else if (name !== undefined) {
    if (typeof name !== "string" || name.trim() === "") {
      errors.push("name must be a non-empty string");
    }
    if (name.length > 50) {
      errors.push("name must be less than 50 characters");
    }
  }

  if (isRequired && !email) {
    errors.push("email is required");
  } else if (email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push("email format is invalid but got: " + email);
    }
  }

  if (age !== undefined && age !== "" && age !== null) {
    const parsedAge = Number(age);

    if (isNaN(parsedAge)) {
      errors.push("age must be a valid number but got: " + age);
    } else if (!Number.isInteger(parsedAge)) {
      errors.push("age must be a whole number but got: " + age);
    } else if (parsedAge <= 0) {
      errors.push("age must be greater than 0 but got: " + age);
    } else if (parsedAge > 120) {
      errors.push("age must be less than 120 but got: " + age);
    }
  }

  return errors;
};

// GET ALL
app.get('/users', (req, res) => {
  const db = readDB();
  res.status(200).json({ success: true, count: db.users.length, data: db.users });
});

// GET ONE
app.get('/users/:id',(req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.status(200).json({ success: true, data: user });
});

// POST - Create User
app.post('/users', (req, res) => {
  const db = readDB();
  const { name, email, age } = req.body;

  const errors = validateUserData(name, email, age, true);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed",
      errors: errors         
    });
  }

  const newUser = {
    id: db.nextId++,
    name: name.trim(),
    email: email.trim(),
    age: age.trim()
    //age: (age !== undefined && age !== "" && age !== null) ? Number(age) : 18
  };

  db.users.push(newUser);
  writeDB(db);

  res.status(201).json({ success: true, message: "User created", data: newUser });
});

// PUT - Full Update
app.put('/users/:id', (req, res) => {
  const db = readDB();
  const index = db.users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });

  const { name, email, age } = req.body;

  // Run validation (all fields required for PUT)
  const errors = validateUserData(name, email, age, true);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed",
      errors: errors
    });
  }

  if (name !== undefined)  db.users[index].name  = name.trim();
  if (email !== undefined) db.users[index].email = email.trim();
  if (age !== undefined)   db.users[index].age   = age !== "" ? Number(age) : null;

  writeDB(db);
  res.status(200).json({ success: true, message: "User updated", data: db.users[index] });
});

// PATCH - Partial Update
app.patch('/users/:id',(req, res) => {
  const db = readDB();
  const index = db.users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });

  const { name, email, age } = req.body;

  
  const errors = validateUserData(name, email, age, false);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed",
      errors: errors
    });
  }

  if (name !== undefined)  db.users[index].name  = name.trim();
  if (email !== undefined) db.users[index].email = email.trim();
  if (age !== undefined)   db.users[index].age   = age !== "" ? Number(age) : null;

  writeDB(db);
  res.status(200).json({ success: true, message: "User partially updated", data: db.users[index] });
});

// DELETE
app.delete('/users/:id', (req, res) => {
  const db = readDB();
  const index = db.users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });

  const deleted = db.users.splice(index, 1);
  writeDB(db);
  res.status(200).json({ success: true, message: "User deleted", data: deleted[0] });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
*/





const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;
const DB_FILE = './database.json';

app.use(express.json());

// ====== BASIC AUTH CREDENTIALS ======
const AUTH_USER = 'admin';
const AUTH_PASS = 'password123';

// ====== BASIC AUTH MIDDLEWARE ======
const basicAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({
      success: false,
      message: 'Authorization header missing. Please provide Basic Auth credentials.'
    });
  }

  const base64Credentials = authHeader.split(' ')[1];
  const decoded = Buffer.from(base64Credentials, 'base64').toString('utf-8');
  const [username, password] = decoded.split(':');

  if (username === AUTH_USER && password === AUTH_PASS) {
    console.log(`✅ Auth success: user "${username}"`);
    next();
  } else {
    console.log(`❌ Auth failed: user "${username}"`);
    return res.status(401).json({
      success: false,
      message: 'Invalid username or password.'
    });
  }
};

// ====== DB HELPERS ======
const readDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], nextId: 1 }));
  }
  return JSON.parse(fs.readFileSync(DB_FILE));
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// ====== VALIDATION ======
const validateUserData = (name, email, age, isRequired = true) => {
  const errors = [];

  if (isRequired && !name) {
    errors.push("name is required");
  } else if (name !== undefined) {
    if (typeof name !== "string" || name.trim() === "") {
      errors.push("name must be a non-empty string");
    }
    if (name.length > 50) {
      errors.push("name must be less than 50 characters");
    }
  }

  if (isRequired && !email) {
    errors.push("email is required");
  } else if (email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push("email format is invalid but got: " + email);
    }
  }

  if (age !== undefined && age !== "" && age !== null) {
    const parsedAge = Number(age);

    if (isNaN(parsedAge)) {
      errors.push("age must be a valid number but got: " + age);
    } else if (!Number.isInteger(parsedAge)) {
      errors.push("age must be a whole number but got: " + age);
    } else if (parsedAge <= 0) {
      errors.push("age must be greater than 0 but got: " + age);
    } else if (parsedAge > 120) {
      errors.push("age must be less than 120 but got: " + age);
    }
  }

  return errors;
};

// ====== ROUTES (all protected with basicAuth) ======

// GET ALL
app.get('/users', basicAuth, (req, res) => {
  const db = readDB();
  res.status(200).json({ success: true, count: db.users.length, data: db.users });
});

// GET ONE
app.get('/users/:id', basicAuth, (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.status(200).json({ success: true, data: user });
});

// POST - Create User
app.post('/users', basicAuth, (req, res) => {
  const db = readDB();
  const { name, email, age } = req.body;

  const errors = validateUserData(name, email, age, true);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed",
      errors: errors
    });
  }

  const newUser = {
    id: db.nextId++,
    name: name.trim(),
    email: email.trim(),
    age: (age !== undefined && age !== "" && age !== null) ? Number(age) : 18
  };

  db.users.push(newUser);
  writeDB(db);

  res.status(201).json({ success: true, message: "User created", data: newUser });
});

// PUT - Full Update
app.put('/users/:id', basicAuth, (req, res) => {
  const db = readDB();
  const index = db.users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });

  const { name, email, age } = req.body;

  const errors = validateUserData(name, email, age, true);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed",
      errors: errors
    });
  }

  if (name !== undefined)  db.users[index].name  = name.trim();
  if (email !== undefined) db.users[index].email = email.trim();
  if (age !== undefined)   db.users[index].age   = age !== "" ? Number(age) : null;

  writeDB(db);
  res.status(200).json({ success: true, message: "User updated", data: db.users[index] });
});

// PATCH - Partial Update
app.patch('/users/:id', basicAuth, (req, res) => {
  const db = readDB();
  const index = db.users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });

  const { name, email, age } = req.body;

  const errors = validateUserData(name, email, age, false);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation Failed",
      errors: errors
    });
  }

  if (name !== undefined)  db.users[index].name  = name.trim();
  if (email !== undefined) db.users[index].email = email.trim();
  if (age !== undefined)   db.users[index].age   = age !== "" ? Number(age) : null;

  writeDB(db);
  res.status(200).json({ success: true, message: "User partially updated", data: db.users[index] });
});

// DELETE
app.delete('/users/:id', basicAuth, (req, res) => {
  const db = readDB();
  const index = db.users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: "User not found" });

  const deleted = db.users.splice(index, 1);
  writeDB(db);
  res.status(200).json({ success: true, message: "User deleted", data: deleted[0] });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));