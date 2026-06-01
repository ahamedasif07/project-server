const express = require("express");
const app = express();
const cors = require("cors");
const port = process.env.PORT || 4000;

const { MongoClient, ServerApiVersion } = require("mongodb");

// middlewares
app.use(
  cors({
    origin: "http://localhost:3000",
  }),
);
app.use(express.json());
// user : rxasif31_db_user
// pass : S8BsMP8CTnQUJmNi
const users = [
  { id: 1, name: "Asif", email: "ahamedasif01729@gmial.com" },
  { id: 2, name: "Alice", email: "alice@example.com" },
  { id: 3, name: "Bob", email: "bob@example.com" },
];

const uri =
  "mongodb+srv://rxasif31_db_user:S8BsMP8CTnQUJmNi@cluster0.tzvnomp.mongodb.net/?appName=Cluster0";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const database = client.db("usersDB");
    const usersCollection = database.collection("users");

    app.post("/users", async (req, res) => {
      try {
        const user = req.body;

        const result = await usersCollection.insertOne(user);

        console.log(result);

        res.send(result);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Failed to insert user" });
      }
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.get("/users", (req, res) => {
  res.json(users);
});

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
