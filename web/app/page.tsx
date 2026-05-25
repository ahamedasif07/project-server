"use client";

import { useEffect, useState } from "react";

type User = {
  id?: number;
  name: string;
  email: string;
};

export default function Home() {
  const API_URL = "http://localhost:4000/users";

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // Form State
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");

  // Fetch Users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }

        const data: User[] = await response.json();

        setUsers(data);
      } catch (err) {
        console.error(err);

        setError("Something went wrong while fetching users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Handle Form Submit
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const creatUser: User = {
      name,
      email,
    };

    fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(creatUser),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("User created:", data);
        setUsers((prevUsers) => [...prevUsers, data]);
        setName("");
        setEmail("");
      });
  };

  return (
    <div className="p-10 max-w-3xl mx-auto">
      <h1 className="text-7xl font-bold underline mb-6">Hello World!</h1>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="border p-6 rounded-lg shadow-md mb-8 space-y-4"
      >
        <h2 className="text-2xl font-bold">Add New User</h2>

        <div>
          <label className="block mb-2 font-medium">Name</label>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-lg p-3 outline-none"
            required
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg p-3 outline-none"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-black text-white px-5 py-3 rounded-lg"
        >
          Add User
        </button>
      </form>

      {/* Users List */}
      <h2 className="text-2xl font-bold mb-4">Users List</h2>

      {loading && <p>Loading users...</p>}

      {error && <p className="text-red-500 font-medium">{error}</p>}

      {!loading && !error && (
        <div className="space-y-4">
          {users.map((user) => (
            <div key={user.id} className="border rounded-lg p-4 shadow-sm">
              <h3 className="text-xl font-semibold">{user.name}</h3>

              <p>{user.email}</p>

              <p>User ID: {user.id}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
