import React, {useEffect, useState} from 'react';
import API_BASE from '../config';

export default function Transactions(){
  const [transactions,setTransactions] = useState([]);
  const [balance,setBalance] = useState(0);
  const [error,setError] = useState('');
  const [showModal,setShowModal] = useState(false);
  const [action,setAction] = useState('deposit');
  const [amount,setAmount] = useState('');

  useEffect(()=>{ fetchData(); }, []);

  async function fetchData(){
    const token = localStorage.getItem('access_token');
    if(!token) return window.location.href = '/customer-login';
    const res = await fetch(API_BASE + '/transactions', { headers: { Authorization: 'Bearer ' + token }});
    if(res.ok){
      const data = await res.json();
      setTransactions(data.transactions);
      setBalance(data.balance);
    }else{
      window.location.href = '/customer-login';
    }
  }

  function openModal(act){ setAction(act); setAmount(''); setShowModal(true); setError(''); }
  function closeModal(){ setShowModal(false); }

  async function submit(){
    const token = localStorage.getItem('access_token');
    const res = await fetch(API_BASE + '/transactions/' + (action === 'deposit' ? 'deposit' : 'withdraw'), {
      method:'POST',
      headers:{ 'Content-Type':'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ amount })
    });
    const data = await res.json();
    if(res.ok){ closeModal(); fetchData(); }
    else setError(data.message || 'Error');
  }

  return (
    <div>
      <h4>Transactions</h4>
      <div className="mb-3">Available balance: <strong>{balance.toFixed(2)}</strong></div>
      <div className="mb-3">
        <button className="btn btn-success me-2" onClick={()=>openModal('deposit')}>Deposit</button>
        <button className="btn btn-danger" onClick={()=>openModal('withdraw')}>Withdraw</button>
      </div>

      <table className="table">
        <thead><tr><th>Type</th><th>Amount</th><th>Note</th><th>Date</th></tr></thead>
        <tbody>
          {transactions.map(t=>(
            <tr key={t.id}>
              <td>{t.type}</td>
              <td>{parseFloat(t.amount).toFixed(2)}</td>
              <td>{t.note}</td>
              <td>{new Date(t.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content p-3">
              <h5>{action === 'deposit' ? 'Deposit' : 'Withdraw'}</h5>
              <p>Available balance: <strong>{balance.toFixed(2)}</strong></p>
              <div className="mb-2">
                <input className="form-control" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Enter amount" />
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="d-flex">
                <button className="btn btn-primary me-2" onClick={submit}>Confirm</button>
                <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
