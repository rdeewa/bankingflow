import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import CustomerLogin from './pages/CustomerLogin';
import BankerLogin from './pages/BankerLogin';
import Transactions from './pages/Transactions';
import Accounts from './pages/Accounts';
import Register from './pages/Register';

function App(){
  return (
    <BrowserRouter>
      <div className="container py-4">
        <h2>Simple Banking System</h2>
        <nav className="mb-3">
          <Link className="me-3" to="/customer-login">Customer Login</Link>
          <Link className="me-3" to="/banker-login">Banker Login</Link>
          <Link to="/register">Register</Link>
        </nav>
        <Routes>
          <Route path="/" element={<CustomerLogin/>} />
          <Route path="/register" element={<Register />} />
          <Route path="/customer-login" element={<CustomerLogin/>} />
          <Route path="/banker-login" element={<BankerLogin/>} />
          <Route path="/transactions" element={<Transactions/>} />
          <Route path="/accounts" element={<Accounts/>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
