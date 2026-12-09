import { Link } from 'react-router-dom';
import { Clock, DoorOpen, Star, Stethoscope } from 'lucide-react';
import { format12Hour } from '../../utils/time';

export default function DoctorCard({ doctor, reviews = [], showBookButton = true }) {
  const docId = String(doctor._id || doctor.id);
  const docReviews = reviews.filter(
    (r) => String(r.doctor?._id || r.doctor || r.doctorId?._id || r.doctorId) === docId
  );

  const avgRating =
    docReviews.length > 0
      ? (docReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / docReviews.length).toFixed(1)
      : '5.0';

  const startTime = doctor.workingStartTime || '09:00';
  const endTime = doctor.workingEndTime || '17:00';
  const roomLabel = doctor.assignedRoom?.roomNumber || doctor.assignedRoom || null;
  const initial = (doctor.name || 'D').replace(/^Dr\.\s*/i, '').charAt(0).toUpperCase();

  return (
    <article className="card card-hoverable doctor-card" style={{ width: '100%' }}>
      <div>
        <div className="doctor-card-top">
          <div className="doctor-avatar">{initial}</div>
          <span className="rating-pill">
            <Star size={13} fill="#E5A00D" color="#E5A00D" />
            <span>{avgRating}</span>
            <span className="rating-count">({docReviews.length})</span>
          </span>
        </div>

        <h3 className="doctor-card-name">{doctor.name}</h3>
        <p className="doctor-card-meta">
          <Stethoscope size={14} />
          <span>
            {doctor.specialty} • {doctor.experience || 0} yrs exp.
          </span>
        </p>

        <div className="doctor-card-details">
          <span>
            <Clock size={13} /> {format12Hour(startTime)} – {format12Hour(endTime)}
          </span>
          {roomLabel && (
            <span>
              <DoorOpen size={13} /> {roomLabel}
            </span>
          )}
        </div>

        {doctor.bio && <p className="doctor-card-bio">{doctor.bio}</p>}
      </div>

      {showBookButton && (
        <Link to={`/book-appointment?doctorId=${docId}`} className="btn btn-secondary btn-block">
          Book Consultation
        </Link>
      )}
    </article>
  );
}
