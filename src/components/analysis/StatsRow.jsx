export function StatsRow({ stats }) {
  return (
    <div className="stats">
      {stats.map(([label, value]) => (
        <section key={label}>
          <small>{label}</small>
          <h2>{value}</h2>
        </section>
      ))}
    </div>
  );
}
