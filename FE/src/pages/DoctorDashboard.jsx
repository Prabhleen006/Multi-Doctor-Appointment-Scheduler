import { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  DoorOpen,
  Stethoscope,
  X
} from 'lucide-react';
import { appointmentsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { format12Hour, getTodayIso } from '../utils/time';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { SkeletonTableRows } from '../components/common/SkeletonLoader';
import ScrollReveal from '../components/common/ScrollReveal';
import WeeklyCalendar from '../components/appointments/WeeklyCalendar';
import RejectModal from '../components/appointments/RejectModal';

export default function DoctorDashboard() {
  const { user, doctorProfile } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await appointmentsApi.getMy();
      setAppointments(res.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load doctor schedule.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleStatusChange = async (id, status) => {
    try {
      await appointmentsApi.updateStatus(id, status);
      const msg =
        status === 'Approved'
          ? 'Appointment approved successfully!'
          : 'Consultation marked as Completed! Patient can now submit feedback.';
      showToast(msg, 'success');
      await loadAppointments();
    } catch (err) {
      showToast(err.message || `Failed to update status to ${status}.`, 'error');
    }
  };

  const todayIso = getTodayIso();
  const pendingAppts = appointments.filter((a) => a.status === 'Pending');
  const todayAppts = appointments.filter((a) => a.date === todayIso && a.status !== 'Cancelled');
  const approvedAppts = appointments.filter((a) => a.status === 'Approved');
  const completedAppts = appointments.filter((a) => a.status === 'Completed');

  const confirmedSchedule = [...approvedAppts, ...completedAppts].sort((a, b) =>
    `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)
  );

  const assignedRoom = doctorProfile?.assignedRoom?.roomNumber || doctorProfile?.room?.roomNumber;

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {doctorProfile?.name || user?.name || 'Doctor'}</h1>
          <p className="page-subtitle">
            Manage patient consultation requests and schedule availability.
          </p>
        </div>
        <div className="doctor-header-badges">
          <span className="status-badge status-approved" style={{ padding: '0.45rem 0.9rem' }}>
            <Stethoscope size={15} /> {doctorProfile?.specialty || 'Specialist'}
          </span>
          {assignedRoom && (
            <span className="status-badge status-completed" style={{ padding: '0.45rem 0.9rem' }}>
              <DoorOpen size={15} /> {assignedRoom}
            </span>
          )}
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="stats-grid stagger-grid">
        <StatCard icon={Clock} value={pendingAppts.length} label="Pending Requests" tone="amber" />
        <StatCard icon={CalendarDays} value={todayAppts.length} label="Today's Visits" tone="accent" />
        <StatCard icon={CheckCircle2} value={approvedAppts.length} label="Total Approved" tone="green" />
        <StatCard icon={CheckCheck} value={completedAppts.length} label="Completed Consultations" tone="plum" />
      </div>

      {/* Pending Requests Queue */}
      <ScrollReveal variant="fade-up" delay={60}>
        <div className="card table-card" style={{ marginBottom: '2rem' }}>
        <div className="table-card-header table-header-pending">
          <h2>
            <Clock size={18} /> Pending Appointment Requests
          </h2>
          <StatusBadge status="Pending" label={`${pendingAppts.length} Pending`} />
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Date &amp; Time</th>
                <th>Duration</th>
                <th>Room</th>
                <th>Reason for Visit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonTableRows rows={3} cols={6} />
              ) : pendingAppts.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={CalendarCheck}
                      message="No pending appointment requests awaiting approval."
                    />
                  </td>
                </tr>
              ) : (
                pendingAppts.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <strong>{a.patient?.name || 'Patient'}</strong>
                      <div className="table-subtext">
                        {a.patient?.phone || a.patient?.email || ''}
                      </div>
                    </td>
                    <td>
                      <strong>{a.date}</strong>
                      <div className="table-subtext">
                        {format12Hour(a.startTime)} – {format12Hour(a.endTime)}
                      </div>
                    </td>
                    <td>{a.duration} mins</td>
                    <td>
                      <span className="room-chip">{a.room?.roomNumber || 'Room'}</span>
                    </td>
                    <td>{a.reason}</td>
                    <td>
                      <div className="action-btn-group">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleStatusChange(a._id, 'Approved')}
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setRejectTarget(a)}
                        >
                          <X size={14} /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </div>
      </ScrollReveal>

      {/* Confirmed Schedule */}
      <ScrollReveal variant="fade-up" delay={110}>
        <div className="card table-card" style={{ marginBottom: '2rem' }}>
        <div className="table-card-header">
          <h2>
            <CalendarCheck size={18} /> Confirmed Consultation Schedule
          </h2>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date &amp; Time</th>
                <th>Room</th>
                <th>Reason</th>
                <th>Lifecycle Status</th>
                <th>Completion Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonTableRows rows={3} cols={6} />
              ) : confirmedSchedule.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={CalendarDays}
                      message="No confirmed consultations on schedule."
                    />
                  </td>
                </tr>
              ) : (
                confirmedSchedule.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <strong>{a.patient?.name || 'Patient'}</strong>
                    </td>
                    <td>
                      <strong>{a.date}</strong>
                      <div className="table-subtext">
                        {format12Hour(a.startTime)} – {format12Hour(a.endTime)}
                      </div>
                    </td>
                    <td>
                      <span className="room-chip">{a.room?.roomNumber || 'Room'}</span>
                    </td>
                    <td>{a.reason}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      {a.status === 'Approved' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleStatusChange(a._id, 'Completed')}
                        >
                          <CheckCheck size={14} /> Mark Completed
                        </button>
                      ) : (
                        <span className="reviewed-pill">
                          <CheckCheck size={14} /> Consultation Completed
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </div>
      </ScrollReveal>

      {/* Weekly Calendar */}
      <ScrollReveal variant="fade-up" delay={150}>
        <div className="card">
          <WeeklyCalendar
            appointments={appointments}
            workingDays={doctorProfile?.workingDays}
          />
        </div>
      </ScrollReveal>

      <RejectModal
        appointment={rejectTarget}
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onSuccess={loadAppointments}
      />
    </div>
  );
}
