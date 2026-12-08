import { useEffect, useState } from 'react';
import { Clock, History, LineChart, Mail, Phone, Stethoscope } from 'lucide-react';
import { appointmentsApi, reviewsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { format12Hour } from '../utils/time';
import StatusBadge from '../components/common/StatusBadge';

export default function ProfilePage() {
  const { user, doctorProfile } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const isDoctor = user?.role === 'doctor';

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [apptsRes, revsRes] = await Promise.all([
          appointmentsApi.getMy(),
          reviewsApi.getAll()
        ]);
        if (active) {
          setAppointments(apptsRes.data || []);
          setReviews(revsRes.data || []);
        }
      } catch {
        // Keep empty arrays on failure
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const completedCount = appointments.filter((a) => a.status === 'Completed').length;

  let thirdStatValue = '0';
  let thirdStatLabel = 'Reviews Submitted';

  if (isDoctor) {
    const docId = String(doctorProfile?._id || doctorProfile?.doctorId || '');
    const docReviews = reviews.filter(
      (r) => String(r.doctor?._id || r.doctor || '') === docId
    );
    const avg =
      docReviews.length > 0
        ? (docReviews.reduce((sum, r) => sum + r.rating, 0) / docReviews.length).toFixed(1)
        : '5.0';
    thirdStatValue = `★ ${avg}`;
    thirdStatLabel = `Avg Rating (${docReviews.length})`;
  } else {
    const myId = String(user?.id || user?._id || '');
    const myReviews = reviews.filter(
      (r) => String(r.patient?._id || r.patient || '') === myId
    );
    thirdStatValue = String(myReviews.length);
  }

  const recentAppts = [...appointments]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="page-container fade-in">
      <div className="profile-layout">
        {/* Left: User Card */}
        <div className="card profile-summary-card">
          <div className="profile-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <h1 className="profile-name">{user?.name || 'User'}</h1>
          <span className="status-badge status-approved" style={{ textTransform: 'uppercase' }}>
            {user?.role || 'user'}
          </span>

          <div className="profile-info-list">
            <div className="profile-info-row">
              <Mail size={16} />
              <span>{user?.email || '—'}</span>
            </div>
            <div className="profile-info-row">
              <Phone size={16} />
              <span>{user?.phone || 'Not provided'}</span>
            </div>

            {isDoctor && doctorProfile && (
              <>
                <div className="profile-info-row">
                  <Stethoscope size={16} />
                  <span>{doctorProfile.specialty || 'General Medicine'}</span>
                </div>
                <div className="profile-info-row">
                  <Clock size={16} />
                  <span>
                    {format12Hour(doctorProfile.workingStartTime || '09:00')} –{' '}
                    {format12Hour(doctorProfile.workingEndTime || '17:00')}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Stats + Activity Log */}
        <div className="stack-md">
          <div className="card">
            <h2 className="section-card-title">
              <LineChart size={18} /> Activity Breakdown
            </h2>
            <div className="grid-3">
              <div className="mini-stat-box">
                <strong>{appointments.length}</strong>
                <span>{isDoctor ? 'Total Consultations' : 'Total Appointments'}</span>
              </div>
              <div className="mini-stat-box">
                <strong>{completedCount}</strong>
                <span>Completed Visits</span>
              </div>
              <div className="mini-stat-box">
                <strong>{thirdStatValue}</strong>
                <span>{thirdStatLabel}</span>
              </div>
            </div>
          </div>

          <div className="card table-card">
            <div className="table-card-header">
              <h2>
                <History size={18} /> Account Activity Log
              </h2>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>{isDoctor ? 'Patient' : 'Doctor'}</th>
                    <th>Room</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="table-center-cell">
                        Loading activity...
                      </td>
                    </tr>
                  ) : recentAppts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="table-center-cell">
                        No activity recorded.
                      </td>
                    </tr>
                  ) : (
                    recentAppts.map((a) => (
                      <tr key={a._id}>
                        <td>
                          <strong>{a.date}</strong>
                        </td>
                        <td>
                          {isDoctor
                            ? a.patient?.name || 'Patient'
                            : `${a.doctor?.name || 'Doctor'} (${a.doctor?.specialty || 'General'})`}
                        </td>
                        <td>
                          <span className="room-chip">{a.room?.roomNumber || 'Room'}</span>
                        </td>
                        <td>
                          <StatusBadge status={a.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
