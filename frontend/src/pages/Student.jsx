import { useEffect, useState } from 'react';
import { api } from '../api';
import Entry from '../components/Entry';

const empty = { title: '', category: 'Hostel', description: '' };

export default function Student() {
  const [list, setList] = useState([]);
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState('');

  const load = () =>
    api('/complaints/my')
      .then(res => setList(Array.isArray(res) ? res : (res.complaints || res.data || [])))
      .catch(e => setMsg(e.message));

  useEffect(() => { load(); }, []);
  const set = key => e => setF({ ...f, [key]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    try {
      await api('/complaints', 'POST', f);
      setF(empty);
      setMsg('Complaint filed.');
      load();
    } catch (err) { setMsg(err.message); }
  };

  return (
    <div className="columns">
      <form className="sheet" onSubmit={submit}>
        <h2>File a complaint</h2>
        <label>Subject<input required value={f.title} onChange={set('title')} /></label>
        <label>Category
          <select value={f.category} onChange={set('category')}>
            {['Hostel', 'Academic', 'Library', 'Infrastructure', 'Other'].map(x => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>What happened?<textarea required rows="4" value={f.description} onChange={set('description')} /></label>
        <button>File complaint</button>
        {msg && <p>{msg}</p>}
      </form>
      <section>
        <h2>Your complaints</h2>
        {list.length === 0 && <p>Nothing filed yet. Use the form to add your first one.</p>}
        {list.map(c => <Entry key={c._id} c={c} />)}
      </section>
    </div>
  );
}
