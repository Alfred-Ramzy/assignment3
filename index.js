const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const port = 3000;

app.use(express.json());

const filePath = path.join(__dirname, "users.json");

// read users from the file
function readUsers() {
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

// write users to the file
function writeUsers(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

// 1- add user
app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  const users = readUsers();

  const emailExist = users.find((user) => user.email == email);
  if (emailExist) {
    return res.status(409).json({ message: "Email already exists." });
  }

  // new id = last id + 1
  let id = 1;
  if (users.length > 0) {
    id = users[users.length - 1].id + 1;
  }

  users.push({ id, name, age, email });
  writeUsers(users);

  res.status(201).json({ message: "User added successfully." });
});

// 2- update user
app.patch("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, age, email } = req.body;
  const users = readUsers();

  const user = users.find((user) => user.id == id);
  if (!user) {
    return res.status(404).json({ message: "User ID not found." });
  }

  if (email) {
    const emailExist = users.find((u) => u.email == email && u.id != id);
    if (emailExist) {
      return res.status(409).json({ message: "Email already exists." });
    }
  }

  let updated = [];
  if (name) {
    user.name = name;
    updated.push("name");
  }
  if (age) {
    user.age = age;
    updated.push("age");
  }
  if (email) {
    user.email = email;
    updated.push("email");
  }

  writeUsers(users);

  res.json({ message: `User ${updated.join(", ")} updated successfully.` });
});

// 3- delete user (id from params or body)
app.delete("/user{/:id}", (req, res) => {
  const id = Number(req.params.id || req.body?.id);
  const users = readUsers();

  const index = users.findIndex((user) => user.id == id);
  if (index == -1) {
    return res.status(404).json({ message: "User ID not found." });
  }

  users.splice(index, 1);
  writeUsers(users);

  res.json({ message: "User deleted successfully." });
});

// 4- get user by name
app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  const users = readUsers();

  const user = users.find((user) => user.name == name);
  if (!user) {
    return res.status(404).json({ message: "User name not found." });
  }

  res.json(user);
});

// 5- get all users
app.get("/user", (req, res) => {
  const users = readUsers();
  res.json(users);
});

// 6- filter users by min age
app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);
  const users = readUsers();

  const result = users.filter((user) => user.age >= minAge);
  if (result.length == 0) {
    return res.status(404).json({ message: "no user found" });
  }

  res.json(result);
});

// 7- get user by id
app.get("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const users = readUsers();

  const user = users.find((user) => user.id == id);
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  res.json(user);
});

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
