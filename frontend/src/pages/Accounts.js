import React, {useEffect, useState} from 'react';
import API_BASE from '../config';

export default function Accounts(){
  const [users,setUsers] = useState([]);
  const [selectedTx, setSelectedTx] = useState([]);
  const [showTx, setShowTx] = useState(false);

  useEffect(()=>{ fetchAccounts(); }, []);

  async function fetchAccounts(){
    const token = localStorage.getItem('access_token');
    if(!token) return window.location.href = '/banker-login';
    const res = await fetch(API_BASE + '/banker/accounts', { headers: { Authorization: 'Bearer ' + token }});
    if(res.ok){
      const data = await res.json();
      setUsers(data.users);
    }else{
      window.location.href = '/banker-login';
    }
  }

  async function viewTransactions(userId){
    const token = localStorage.getItem('access_token');
    const res = await fetch(API_BASE + '/banker/accounts/' + userId + '/transactions', { headers: { Authorization: 'Bearer ' + token }});
    if(res.ok){
      const data = await res.json();
      setSelectedTx(data.transactions);
      setShowTx(true);
    }
  }

  return (
    <div>
      <h4>All Customer Accounts</h4>
      <table className="table">
        <thead><tr><th>Username</th><th>Email</th><th>Balance</th><th>Action</th></tr></thead>
        <tbody>
          {users.map(u=>(
            <tr key={u.id}>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.balance.toFixed(2)}</td>
              <td><button className="btn btn-sm btn-info" onClick={()=>viewTransactions(u.id)}>View Transactions</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      {showTx && (
        <div className="card p-3">
          <h5>User Transactions</h5>
          <button className="btn btn-sm btn-secondary mb-2" onClick={()=>setShowTx(false)}>Close</button>
          <table className="table">
            <thead><tr><th>Type</th><th>Amount</th><th>Note</th><th>Date</th></tr></thead>
            <tbody>
              {selectedTx.map(t=>(
                <tr key={t.id}>
                  <td>{t.type}</td>
                  <td>{parseFloat(t.amount).toFixed(2)}</td>
                  <td>{t.note}</td>
                  <td>{new Date(t.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
