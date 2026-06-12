export default function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <article className="stat-card" data-reveal>
      <div className={`stat-icon ${accent}`}>
        <Icon size={24} />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
