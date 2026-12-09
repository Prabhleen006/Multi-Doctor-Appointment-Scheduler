import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Ban,
  CalendarDays,
  CalendarPlus,
  CalendarX,
  CheckCircle2,
  Clock,
  DoorOpen,
  Hourglass,
  RotateCcw,
  Star,
  X
} from 'lucide-react';
import { appointmentsApi, reviewsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { format12Hour, getTodayIso } from '../utils/time';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { SkeletonTableRows } from '../components/common/SkeletonLoader';
import ScrollReveal from '../components/common/ScrollReveal';
import WeeklyCalendar from '../components/appointments/WeeklyCalendar';
import RescheduleModal from '../components/appointments/RescheduleModal';
import ReviewModal from '../components/appointments/ReviewModal';

export default function PatientDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptsRes, revsRes] = await Promise.all([
        appointmentsApi.getMy(),
        reviewsApi.getAll()
      ]);
      setAppointments(apptsRes.data || []);
      setReviews(revsRes.data || []);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this appointment? The doctor and consultation room will be released immediately.'
    );
    if (!confirmed) return;

    try {
      await appointmentsApi.cancel(id);
      showToast('Appointment cancelled and resources released.', 'info');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to cancel appointment.', 'error');
    }
  };

  const nextUpcoming = useMemo(() => {
    const today = getTodayIso();
    return appointments
      .filter((a) => (a.status === 'Approved' || a.status === 'Pending') && a.date >= today)
      .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))[0] || null;
  }, [appointments]);

  const upcomingCount = appointments.filter((a) => a.status === 'Approved').length;
  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const cancelledCount = appointments.filter(
    (a) => a.status === 'Cancelled' || a.status === 'Rejected'
  ).length;

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name || 'Patient'}</h1>
          <p className="page-subtitle">
            Manage your healthcare appointments and track real-time consultation status.
          </p>
        </div>
        <Link to="/book-appointment" className="btn btn-primary btn-lg">
          <CalendarPlus size={18} /> Book an Appointment
        </Link>
      </div>

      {/* Upcoming Spotlight */}
      {nextUpcoming && (
        <div className="card card-hoverable upcoming-spotlight" style={{ marginBottom: '1.75rem' }}>
          <div className="upcoming-spotlight-main">
            <span className="spotlight-eyebrow">Next Scheduled Visit</span>
            <h3>
              {nextUpcoming.doctor?.name || 'Doctor'} •{' '}
              <span>{nextUpcoming.doctor?.specialty}</span>
            </h3>
            <div className="spotlight-meta">
              <span>
                <CalendarDays size={14} /> {nextUpcoming.date}
              </span>
              <span>
                <Clock size={14} /> {format12Hour(nextUpcoming.startTime)} –{' '}
                {format12Hour(nextUpcoming.endTime)}
              </span>
              <span>
                <DoorOpen size={14} /> {nextUpcoming.room?.roomNumber || 'Room'}
              </span>
            </div>
          </div>
          <div className="upcoming-spotlight-actions">
            <StatusBadge status={nextUpcoming.status} />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setRescheduleTarget(nextUpcoming)}
            >
              <RotateCcw size={13} /> Reschedule
            </button>
          </div>
        </div>
      )}

      {/* KPI Stats */}
      <div className="stats-grid stagger-grid">
        <StatCard icon={CalendarDays} value={upcomingCount} label="Upcoming Visits" tone="accent" />
        <StatCard icon={Hourglass} value={pendingCount} label="Pending Requests" tone="amber" />
        <StatCard icon={CheckCircle2} value={completedCount} label="Completed Visits" tone="green" />
        <StatCard icon={Ban} value={cancelledCount} label="Cancelled / Rejected" tone="rose" />
      </div>

      {/* Weekly Calendar */}
      <ScrollReveal variant="fade-up" delay={80}>
        <div className="card" style={{ marginBottom: '2rem' }}>
          <WeeklyCalendar appointments={appointments} />
        </div>
      </ScrollReveal>

      {/* Appointments History Table */}
      <ScrollReveal variant="fade-up" delay={140}>
        <div className="card table-card">
        <div className="table-card-header">
          <h2>My Consultation History &amp; Reviews</h2>
          <Link to="/appointments" className="btn btn-secondary btn-sm">
            View Full Directory <ArrowRight size={14} />
          </Link>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Doctor</th>
                <th>Specialty</th>
                <th>Room</th>
                <th>Status</th>
                <th>Actions / Review</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonTableRows rows={4} cols={6} />
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={CalendarX}
                      message="No appointment records found. Book your first consultation today!"
                      action={
                        <Link to="/book-appointment" className="btn btn-primary btn-sm">
                          Book Appointment
                        </Link>
                      }
                    />
                  </td>
                </tr>
              ) : (
                appointments.map((appt) => {
                  const hasReviewed = reviews.some(
                    (r) => String(r.appointment?._id || r.appointment) === String(appt._id)
                  );
                  const canModify = appt.status === 'Approved' || appt.status === 'Pending';

                  return (
                    <tr key={appt._id}>
                      <td>
                        <strong>{appt.date}</strong>
                        <div className="table-subtext">
                          {format12Hour(appt.startTime)} – {format12Hour(appt.endTime)}
                        </div>
                      </td>
                      <td>
                        <strong>{appt.doctor?.name || 'Doctor'}</strong>
                      </td>
                      <td>{appt.doctor?.specialty || '—'}</td>
                      <td>
                        <span className="room-chip">{appt.room?.roomNumber || 'Room'}</span>
                      </td>
                      <td>
                        <StatusBadge
                          status={appt.status}
                          label={
                            appt.status === 'Pending' ? 'Waiting Doctor Approval' : appt.status
                          }
                        />
                      </td>
                      <td>
                        {canModify && (
                          <div className="action-btn-group">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setRescheduleTarget(appt)}
                            >
                              <RotateCcw size={13} /> Reschedule
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleCancel(appt._id)}
                            >
                              <X size={13} /> Cancel
                            </button>
                          </div>
                        )}
                        {appt.status === 'Completed' &&
                          (hasReviewed ? (
                            <span className="reviewed-pill">
                              <CheckCircle2 size={14} /> Review Submitted
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => setReviewTarget(appt)}
                            >
                              <Star size={13} /> Rate Experience
                            </button>
                          ))}
                        {appt.status === 'Rejected' && (
                          <span className="table-subtext" title={appt.rejectionReason || ''}>
                            {appt.rejectionReason || 'Doctor Unavailable'}
                          </span>
                        )}
                        {appt.status === 'Cancelled' && (
                          <span className="table-subtext">
                            <Clock size={12} style={{ verticalAlign: 'middle' }} /> Slot Released
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        </div>
      </ScrollReveal>

      <RescheduleModal
        appointment={rescheduleTarget}
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        onSuccess={loadData}
      />

      <ReviewModal
        appointment={reviewTarget}
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        onSuccess={loadData}
      />
    </div>
  );
}
