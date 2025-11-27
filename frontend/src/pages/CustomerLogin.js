import React, {useState} from 'react';
import API_BASE from '../config';

export default function CustomerLogin(){
  const [username,setUsername] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch(API_BASE + '/auth/customer/login', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({username, password})
    });
    const data = await res.json();
    if(res.ok){
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = '/transactions';
    }else{
      setError(data.message || 'Login failed');
    }
  }

  return (
    <div className="col-md-6">
      <h4>Customer Login</h4>
      <form onSubmit={submit}>
        <div className="mb-2">
          <label className="form-label">Username or Email</label>
          <input className="form-control" value={username} onChange={e=>setUsername(e.target.value)} />
        </div>
        <div className="mb-2">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        <button className="btn btn-primary">Login</button>
      </form>
    </div>
  );
}
