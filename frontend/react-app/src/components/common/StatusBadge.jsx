const STATUS_LABELS = {
  Pending: 'Pending',
  Approved: 'Approved',
  Completed: 'Completed',
  Rejected: 'Rejected',
  Cancelled: 'Cancelled'
};

export default function StatusBadge({ status, label }) {
  const safeStatus = STATUS_LABELS[status] ? status : 'Pending';
  return (
    <span className={`status-badge status-${safeStatus.toLowerCase()}`}>
      {label || STATUS_LABELS[safeStatus]}
    </span>
  );
}
