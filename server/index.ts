import express from "express";

import type { Application, Request, Response, NextFunction } from "express";

import cors from "cors";

import dotenv from "dotenv";

import {
  MongoClient,
  ObjectId,
  ServerApiVersion,
  type Collection,
  type Db,
  type WithId,
} from "mongodb";

dotenv.config();

// ----------------------------------
// TYPES
// ----------------------------------

interface User {
  name: string;
  email: string;
}

// ----------------------------------
// APP CONFIG
// ----------------------------------

const app: Application = express();

const port: number = Number(process.env.PORT) || 4000;

// ----------------------------------
// MIDDLEWARES
// ----------------------------------

app.use(
  cors({
    origin: "http://localhost:3001",
    credentials: true,
  }),
);

app.use(express.json());

// ----------------------------------
// MONGODB
// ----------------------------------

const uri: string = process.env.MONGODB_URI as string;

if (!uri) {
  throw new Error("MONGODB_URI is missing in .env");
}

const client: MongoClient = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let db: Db;
let usersCollection: Collection<User>;

// ----------------------------------
// DATABASE CONNECTION
// ----------------------------------

async function connectDB(): Promise<void> {
  try {
    await client.connect();

    db = client.db("myDB");

    usersCollection = db.collection<User>("users");

    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error);

    process.exit(1);
  }
}

// ----------------------------------
// ROUTES
// ----------------------------------

app.get("/", (_req: Request, res: Response): void => {
  res.send("🚀 Server Running");
});

// GET ALL USERS
app.get(
  "/users",
  async (
    _req: Request,
    res: Response<WithId<User>[]>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const users = await usersCollection.find().toArray();

      res.status(200).json(users);
    } catch (error) {
      next(error);
    }
  },
);

// GET SINGLE USER
app.get(
  "/users/:id",
  async (
    req: Request<{ id: string }>,
    res: Response<WithId<User> | { message: string }>,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        res.status(400).json({
          message: "Invalid user ID",
        });

        return;
      }

      const user = await usersCollection.findOne({
        _id: new ObjectId(id),
      });

      if (!user) {
        res.status(404).json({
          message: "User not found",
        });

        return;
      }

      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  },
);

// CREATE USER
app.post(
  "/users",
  async (
    req: Request<{}, {}, User>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        res.status(400).json({
          message: "Name and email are required",
        });

        return;
      }

      const newUser: User = {
        name,
        email,
      };

      const result = await usersCollection.insertOne(newUser);

      res.status(201).json({
        message: "User created successfully",
        insertedId: result.insertedId,
      });
    } catch (error) {
      next(error);
    }
  },
);

// DELETE USER
app.delete(
  "/users/:id",
  async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        res.status(400).json({
          message: "Invalid user ID",
        });

        return;
      }

      const result = await usersCollection.deleteOne({
        _id: new ObjectId(id),
      });

      if (result.deletedCount === 0) {
        res.status(404).json({
          message: "User not found",
        });

        return;
      }

      res.status(200).json({
        message: "User deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

// ----------------------------------
// GLOBAL ERROR HANDLER
// ----------------------------------

app.use(
  (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
    console.error(err.stack);

    res.status(500).json({
      message: "Internal Server Error",
    });
  },
);

// ----------------------------------
// START SERVER
// ----------------------------------

async function startServer(): Promise<void> {
  await connectDB();

  app.listen(port, (): void => {
    console.log(`🚀 Server running on port ${port}`);
  });
}

startServer();
