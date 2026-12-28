export default function Entry({ c, children }) {
  return (
    <article className="entry">
      <div className="no">No. {c._id.slice(-5)}<br />{new Date(c.createdAt).toLocaleDateString('en-IN')}</div>
      <div>
        <span className={'stamp ' + c.status.replace(' ', '')}>{c.status}</span>
        <h3>{c.title}</h3>
        <p className="meta">
          {c.category}{c.student?.name && `, filed by ${c.student.name} ${c.student.rollNo || ''}`}
        </p>
        <p>{c.description}</p>
        {c.remarks.map(r => <p className="remark" key={r._id}>Office: {r.text}</p>)}
        {children}
      </div>
    </article>
  );
}
