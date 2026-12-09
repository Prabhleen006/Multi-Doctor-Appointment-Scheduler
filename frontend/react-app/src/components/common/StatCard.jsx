export default function StatCard({ icon: Icon, value, label, tone = 'accent' }) {
  return (
    <div className="card card-hoverable stat-card">
      <div className={`stat-icon-box stat-tone-${tone}`}>
        {Icon && <Icon size={22} />}
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
