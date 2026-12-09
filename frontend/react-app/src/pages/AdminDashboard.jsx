import { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  CalendarDays,
  Check,
  CheckCheck,
  DoorOpen,
  Hourglass,
  Shield,
  Stethoscope,
  Users,
  X
} from 'lucide-react';
import { adminApi, appointmentsApi, doctorsApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import { format12Hour } from '../utils/time';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { SkeletonTableRows } from '../components/common/SkeletonLoader';
import RejectModal from '../components/appointments/RejectModal';

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments');
  const [rejectTarget, setRejectTarget] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, roomsRes, docsRes, apptsRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getRooms(),
        doctorsApi.getAll(),
        appointmentsApi.getMy()
      ]);
      setStats(statsRes.data || statsRes.stats || null);
      setRooms(roomsRes.data || []);
      setDoctors(docsRes.data || []);
      setAppointments(apptsRes.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load admin overview.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await appointmentsApi.updateStatus(id, status);
      showToast(`Appointment updated to ${status}.`, 'success');
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to update appointment.', 'error');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment and release both doctor and room?')) return;
    try {
      await appointmentsApi.cancel(id);
      showToast('Appointment cancelled and resources released.', 'info');
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to cancel appointment.', 'error');
    }
  };

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Shield size={26} /> Clinic Administration
          </h1>
          <p className="page-subtitle">
            Monitor clinic-wide appointments, active physicians, and consultation room allocations.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid stagger-grid">
        <StatCard
          icon={Users}
          value={stats?.totalPatients ?? '—'}
          label="Registered Patients"
          tone="accent"
        />
        <StatCard
          icon={Stethoscope}
          value={stats?.totalDoctors ?? '—'}
          label="Active Doctors"
          tone="green"
        />
        <StatCard
          icon={DoorOpen}
          value={stats?.totalRooms ?? '—'}
          label="Consultation Rooms"
          tone="plum"
        />
        <StatCard
          icon={CalendarDays}
          value={stats?.totalAppointments ?? '—'}
          label="Total Appointments"
          tone="amber"
        />
      </div>

      {/* Status Summary Strip */}
      {stats && (
        <div className="card admin-breakdown-strip" style={{ marginBottom: '2rem' }}>
          <div className="breakdown-pill">
            <Hourglass size={15} /> Pending: <strong>{stats.pendingCount}</strong>
          </div>
          <div className="breakdown-pill">
            <Check size={15} /> Approved: <strong>{stats.approvedCount}</strong>
          </div>
          <div className="breakdown-pill">
            <CheckCheck size={15} /> Completed: <strong>{stats.completedCount}</strong>
          </div>
          <div className="breakdown-pill">
            <Ban size={15} /> Cancelled: <strong>{stats.cancelledCount}</strong>
          </div>
          <div className="breakdown-pill">
            <X size={15} /> Rejected: <strong>{stats.rejectedCount}</strong>
          </div>
        </div>
      )}

      {/* Section Tabs */}
      <div className="filter-bar card" style={{ marginBottom: '1.5rem' }}>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('appointments')}
        >
          All Appointments ({appointments.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'doctors' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('doctors')}
        >
          Clinic Doctors ({doctors.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'rooms' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('rooms')}
        >
          Consultation Rooms ({rooms.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'appointments' && (
        <div className="card table-card">
          <div className="table-card-header">
            <h2>All Clinic Appointments</h2>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Room</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <SkeletonTableRows rows={5} cols={6} />
                ) : appointments.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState icon={CalendarDays} message="No appointments recorded yet." />
                    </td>
                  </tr>
                ) : (
                  appointments.map((a) => (
                    <tr key={a._id}>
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
                        <StatusBadge status={a.status} />
                      </td>
                      <td>
                        <div className="action-btn-group">
                          {a.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleStatusUpdate(a._id, 'Approved')}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => setRejectTarget(a)}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {a.status === 'Approved' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleStatusUpdate(a._id, 'Completed')}
                            >
                              Complete
                            </button>
                          )}
                          {(a.status === 'Pending' || a.status === 'Approved') && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleCancel(a._id)}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'doctors' && (
        <div className="card table-card">
          <div className="table-card-header">
            <h2>Clinic Medical Staff</h2>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Specialty</th>
                  <th>Default Room</th>
                  <th>Hours</th>
                  <th>Working Days</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d._id}>
                    <td>
                      <strong>{d.name}</strong>
                      <div className="table-subtext">{d.email}</div>
                    </td>
                    <td>{d.specialty}</td>
                    <td>
                      <span className="room-chip">{d.assignedRoom?.roomNumber || 'Unassigned'}</span>
                    </td>
                    <td>
                      {format12Hour(d.workingStartTime)} – {format12Hour(d.workingEndTime)}
                    </td>
                    <td className="table-subtext">{(d.workingDays || []).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'rooms' && (
        <div className="card table-card">
          <div className="table-card-header">
            <h2>Consultation Rooms</h2>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Room Number</th>
                  <th>Suite Type</th>
                  <th>Supported Specialties</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <strong>{r.roomNumber}</strong>
                    </td>
                    <td>{r.type}</td>
                    <td>{(r.supportedSpecialties || []).join(', ')}</td>
                    <td>
                      <StatusBadge
                        status={r.isActive ? 'Approved' : 'Cancelled'}
                        label={r.isActive ? 'Active' : 'Inactive'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <RejectModal
        appointment={rejectTarget}
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onSuccess={loadAdminData}
      />
    </div>
  );
}
