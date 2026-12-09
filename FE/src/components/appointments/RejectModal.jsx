import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import { appointmentsApi } from '../../services/api';
import { useToast } from '../../hooks/useToast';

export default function RejectModal({ appointment, isOpen, onClose, onSuccess }) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!appointment) return;

    setSubmitting(true);
    try {
      await appointmentsApi.updateStatus(appointment._id, 'Rejected', reason.trim());
      showToast('Appointment request rejected and slot released.', 'info');
      setReason('');
      onClose();
      onSuccess?.();
    } catch (err) {
      showToast(err.message || 'Failed to reject appointment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reject Appointment">
      <form onSubmit={handleSubmit} className="form-stack">
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Patient: <strong>{appointment?.patient?.name || 'Patient'}</strong> • {appointment?.date}
        </p>

        <div className="form-group">
          <label htmlFor="reject-reason" className="form-label">
            Reason for Rejection *
          </label>
          <textarea
            id="reject-reason"
            className="form-control"
            rows={3}
            placeholder="e.g. Doctor emergency leave / unavailable at requested time."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className={`btn btn-danger btn-block ${submitting ? 'btn-loading' : ''}`}
          disabled={submitting}
        >
          {submitting && <Loader2 size={16} className="btn-spinner" />}
          {submitting ? 'Updating...' : 'Confirm Rejection'}
        </button>
      </form>
    </Modal>
  );
}
