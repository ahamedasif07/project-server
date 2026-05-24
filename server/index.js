const express = require("express");
const app = express();
const cors = require("cors");
const port = process.env.PORT || 4000;

// middlewares
app.use(
  cors({
    origin: "http://localhost:3001",
  }),
);
app.use(express.json());

const users = [
  { id: 1, name: "Asif", email: "ahamedasif01729@gmial.com" },
  { id: 2, name: "Alice", email: "alice@example.com" },
  { id: 3, name: "Bob", email: "bob@example.com" },
];

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.get("/users", (req, res) => {
  res.json(users);
});
app.post("/users", (req, res) => {
  console.log("Received POST request to /users with body:", req.body);
  const { name, email } = req.body;
  const newUser = { id: users.length + 1, name, email };
  console.log(req.body);
  users.push(newUser);
  res.send(newUser);
});
app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
