import { useEffect, useState } from 'react';
import { api } from '../api';
import Entry from '../components/Entry';

const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

function Update({ c, onSave }) {
  const [status, setStatus] = useState(c.status);
  const [remark, setRemark] = useState('');
  const submit = async e => {
    e.preventDefault();
    try {
      await api(`/complaints/${c._id}`, 'PATCH', { status, remark });
      setRemark('');
      onSave();
    } catch (err) { alert(err.message); }
  };
  return (
    <form className="row" onSubmit={submit}>
      <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}>
        {statuses.map(s => <option key={s}>{s}</option>)}
      </select>
      <input aria-label="Remark" placeholder="Add a remark" value={remark} onChange={e => setRemark(e.target.value)} />
      <button>Save update</button>
    </form>
  );
}

export default function Admin() {
  const [list, setList] = useState([]);
  const [stats, setStats] = useState({});
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    const q = new URLSearchParams({ status, category });
    api('/complaints?' + q)
      .then(res => setList(Array.isArray(res) ? res : (res.complaints || res.data || [])))
      .catch(e => setMsg(e.message));

    api('/complaints/stats')
      .then(res => {
        const raw = res.stats || res.data || res || {};
        if (Array.isArray(raw)) {
          const map = { total: 0 };
          raw.forEach(item => {
            map[item._id] = item.count;
            map.total += item.count;
          });
          setStats(map);
        } else {
          setStats({
            total: raw.total ?? raw.totalComplaints ?? raw.all ?? 0,
            Pending: raw.Pending ?? raw.pending ?? 0,
            'In Progress': raw['In Progress'] ?? raw.inProgress ?? raw.in_progress ?? 0,
            Resolved: raw.Resolved ?? raw.resolved ?? 0,
            Rejected: raw.Rejected ?? raw.rejected ?? 0,
          });
        }
      })
      .catch(e => setMsg(e.message));
  };
  useEffect(load, [status, category]);

  return (
    <section>
      <h2>All complaints</h2>
      {msg && <p className="error">{msg}</p>}
      <div className="tally">
        {['total', ...statuses].map(s => (
          <button key={s} className={(s === 'total' ? '' : s) === status ? 'on' : ''}
            onClick={() => setStatus(s === 'total' ? '' : s)}>
            <b>{stats[s] ?? 0}</b>{s === 'total' ? 'All' : s}
          </button>
        ))}
      </div>
      <label className="filter">Category
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Every category</option>
          {['Hostel', 'Academic', 'Library', 'Infrastructure', 'Other'].map(x => <option key={x}>{x}</option>)}
        </select>
      </label>
      {list.length === 0 && <p>No complaints match these filters.</p>}
      {list.map(c => <Entry key={c._id} c={c}><Update c={c} onSave={load} /></Entry>)}
    </section>
  );
}
