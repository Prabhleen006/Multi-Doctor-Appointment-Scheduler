import { useCallback, useEffect, useState } from 'react';
import { Ban, CalendarDays, Filter, FolderOpen } from 'lucide-react';
import { appointmentsApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import { format12Hour } from '../utils/time';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { SkeletonTableRows } from '../components/common/SkeletonLoader';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled'];

export default function AppointmentsPage() {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('All');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'All' ? { status: statusFilter } : {};
      const res = await appointmentsApi.getMy(params);
      setAppointments(res.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load appointments.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this appointment? Consultation room and physician slot will be released immediately.'
    );
    if (!confirmed) return;

    try {
      await appointmentsApi.cancel(id);
      showToast('Appointment successfully cancelled and resources released.', 'info');
      await loadAppointments();
    } catch (err) {
      showToast(err.message || 'Failed to cancel appointment.', 'error');
    }
  };

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <CalendarDays size={26} /> Appointment Management
          </h1>
          <p className="page-subtitle">
            Search, filter, and track all your scheduled consultations.
          </p>
        </div>
      </div>

      {/* Status Filter Bar */}
      <div className="card filter-bar" style={{ marginBottom: '1.75rem' }}>
        <span className="filter-label">
          <Filter size={15} /> Filter Status:
        </span>
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Directory Table */}
      <div className="card table-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date &amp; Time</th>
                <th>Patient</th>
                <th>Doctor &amp; Specialty</th>
                <th>Room</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonTableRows rows={5} cols={7} />
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={FolderOpen}
                      message="No appointments match the selected status criteria."
                    />
                  </td>
                </tr>
              ) : (
                appointments.map((a) => {
                  const canCancel = a.status === 'Pending' || a.status === 'Approved';
                  return (
                    <tr key={a._id}>
                      <td>
                        <code className="appt-id-code">#{a._id.slice(-6).toUpperCase()}</code>
                      </td>
                      <td>
                        <strong>{a.date}</strong>
                        <div className="table-subtext">
                          {format12Hour(a.startTime)} – {format12Hour(a.endTime)}
                        </div>
                      </td>
                      <td>
                        <strong>{a.patient?.name || 'Patient'}</strong>
                        <div className="table-subtext">{a.patient?.email || ''}</div>
                      </td>
                      <td>
                        <strong>{a.doctor?.name || 'Doctor'}</strong>
                        <div className="table-subtext">{a.doctor?.specialty || ''}</div>
                      </td>
                      <td>
                        <span className="room-chip">{a.room?.roomNumber || 'Room'}</span>
                      </td>
                      <td>
                        {a.reason}
                        {a.rejectionReason && (
                          <div className="rejection-note">
                            <strong>Rejection note:</strong> {a.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.4rem' }}>
                          <StatusBadge status={a.status} />
                          {canCancel && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleCancel(a._id)}
                            >
                              <Ban size={12} /> Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
