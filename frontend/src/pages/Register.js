import React, { useState } from 'react';
import API_BASE from '../config';

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer"); // default
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");

    const res = await fetch(API_BASE + "/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, role })
    });

    const data = await res.json();
    setMessage(data.message);

    if (res.ok) {
      setUsername("");
      setEmail("");
      setPassword("");
      setRole("customer");
    }
  };

  return (
    <div className="col-md-6 mx-auto mt-4">
      <h3>Create New Account</h3>
      <form onSubmit={submit}>
        <div className="mb-2">
          <label>Username</label>
          <input className="form-control"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required />
        </div>

        <div className="mb-2">
          <label>Email</label>
          <input className="form-control"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required />
        </div>

        <div className="mb-2">
          <label>Password</label>
          <input type="password" className="form-control"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required />
        </div>

        <div className="mb-2">
          <label>Select Role</label>
          <select className="form-control"
            value={role}
            onChange={e => setRole(e.target.value)}>
            <option value="customer">Customer</option>
            <option value="banker">Banker</option>
          </select>
        </div>

        {message && <div className="alert alert-info mt-2">{message}</div>}

        <button className="btn btn-success mt-2">Register</button>
      </form>
    </div>
  );
}
