import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MessageSquareOff, Star } from 'lucide-react';
import { doctorsApi, reviewsApi } from '../services/api';
import StarRating from '../components/common/StarRating';
import EmptyState from '../components/common/EmptyState';
import { SkeletonCardGrid } from '../components/common/SkeletonLoader';
import ScrollReveal from '../components/common/ScrollReveal';

export default function ReviewsPage() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('All');
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState('0.0');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    doctorsApi
      .getAll()
      .then((res) => {
        if (active) setDoctors(res.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    reviewsApi
      .getAll(selectedDoctorId)
      .then((res) => {
        if (!active) return;
        const list = res.data || [];
        setReviews(list);
        const avg =
          res.averageRating ||
          (list.length > 0
            ? (list.reduce((sum, r) => sum + r.rating, 0) / list.length).toFixed(1)
            : '0.0');
        setAverageRating(avg);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDoctorId]);

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Star size={26} color="#E5A00D" fill="#E5A00D" /> Verified Patient Reviews
          </h1>
          <p className="page-subtitle">
            Transparent feedback submitted after doctor consultation completion.
          </p>
        </div>
      </div>

      {/* Rating Summary + Filter */}
      <div className="card reviews-summary-card">
        <div className="reviews-score-block">
          <div className="reviews-score-number">{averageRating}</div>
          <div style={{ display: 'flex', justifyContent: 'center', margin: '0.35rem 0' }}>
            <StarRating value={Math.round(Number(averageRating) || 0)} readOnly size={18} />
          </div>
          <p className="muted-copy" style={{ fontSize: '0.85rem' }}>
            Based on {reviews.length} verified patient review{reviews.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="reviews-filter-block">
          <label htmlFor="review-doctor-filter" className="form-label">
            Filter Reviews by Physician
          </label>
          <select
            id="review-doctor-filter"
            className="form-control"
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
          >
            <option value="All">All Clinic Doctors &amp; Specialties</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.specialty})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reviews Grid */}
      {loading ? (
        <SkeletonCardGrid count={4} columns={2} />
      ) : reviews.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={MessageSquareOff}
            message="No verified patient reviews recorded yet for the selected physician."
          />
        </div>
      ) : (
        <div className="grid-2">
          {reviews.map((r, idx) => {
            const docName = r.doctor?.name || 'Doctor';
            const specialty = r.doctor?.specialty;
            const apptShortId = r.appointment?._id
              ? r.appointment._id.slice(-6).toUpperCase()
              : typeof r.appointment === 'string'
                ? r.appointment.slice(-6).toUpperCase()
                : 'VISIT';
            const dateStr = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recent';

            return (
              <ScrollReveal key={r._id} variant="fade-up" delay={(idx % 2) * 75} style={{ display: 'flex' }}>
                <article className="card card-hoverable review-card" style={{ width: '100%' }}>
                  <div>
                    <div className="review-card-top">
                      <div>
                        <h4>{docName}</h4>
                        <span className="review-meta-sub">
                          {specialty ? `${specialty} • ` : ''}Consultation #{apptShortId}
                        </span>
                      </div>
                      <StarRating value={r.rating} readOnly size={16} />
                    </div>
                    <p className="review-quote">&ldquo;{r.comment}&rdquo;</p>
                  </div>

                  <div className="review-card-footer">
                    <span className="verified-tag">
                      <CheckCircle2 size={14} /> Verified Patient
                      {r.patient?.name ? ` (${r.patient.name})` : ''}
                    </span>
                    <span className="review-date">
                      <Calendar size={13} /> {dateStr}
                    </span>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
