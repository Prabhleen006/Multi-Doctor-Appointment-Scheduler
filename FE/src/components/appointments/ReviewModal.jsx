import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import StarRating from '../common/StarRating';
import { reviewsApi } from '../../services/api';
import { useToast } from '../../hooks/useToast';

export default function ReviewModal({ appointment, isOpen, onClose, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!appointment) return;

    if (comment.trim().length < 5) {
      showToast('Review comment must be at least 5 characters.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await reviewsApi.create({
        appointmentId: appointment._id,
        rating,
        comment: comment.trim()
      });
      showToast('Thank you! Your verified review has been saved.', 'success');
      setComment('');
      setRating(5);
      onClose();
      onSuccess?.();
    } catch (err) {
      showToast(err.message || 'Failed to submit review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="How was your experience?">
      <form onSubmit={handleSubmit} className="form-stack">
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '0.6rem', fontSize: '0.92rem' }}>
            Rate your consultation with <strong>{appointment?.doctor?.name || 'Doctor'}</strong>
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <StarRating value={rating} onChange={setRating} size={28} />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="review-comment" className="form-label">
            Tell us about your consultation experience *
          </label>
          <textarea
            id="review-comment"
            className="form-control"
            rows={4}
            placeholder="Share details about the doctor's diagnosis, clarity, and professionalism..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className={`btn btn-primary btn-block ${submitting ? 'btn-loading' : ''}`}
          disabled={submitting}
        >
          {submitting && <Loader2 size={16} className="btn-spinner" />}
          {submitting ? 'Submitting Review...' : 'Submit Verified Review'}
        </button>
      </form>
    </Modal>
  );
}
