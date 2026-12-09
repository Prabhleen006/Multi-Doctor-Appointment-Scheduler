import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import { appointmentsApi } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { getTodayIso } from '../../utils/time';

export default function RescheduleModal({ appointment, isOpen, onClose, onSuccess }) {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (appointment) {
      setDate(appointment.date || '');
      setStartTime(appointment.startTime || '');
    }
  }, [appointment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!appointment) return;

    setSubmitting(true);
    try {
      await appointmentsApi.reschedule(appointment._id, { date, startTime });
      showToast('Appointment rescheduled successfully! Awaiting confirmation.', 'success');
      onClose();
      onSuccess?.();
    } catch (err) {
      showToast(err.message || 'Reschedule conflict: Slot unavailable.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reschedule Consultation">
      <form onSubmit={handleSubmit} className="form-stack">
        <div className="form-group">
          <label className="form-label">Doctor & Consultation Room</label>
          <input
            type="text"
            className="form-control"
            readOnly
            value={`${appointment?.doctor?.name || 'Doctor'} • ${appointment?.room?.roomNumber || 'Room'}`}
          />
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="reschedule-date" className="form-label">
              New Date *
            </label>
            <input
              id="reschedule-date"
              type="date"
              className="form-control"
              min={getTodayIso()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reschedule-time" className="form-label">
              New Start Time *
            </label>
            <input
              id="reschedule-time"
              type="time"
              className="form-control"
              step="1800"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className={`btn btn-primary btn-block ${submitting ? 'btn-loading' : ''}`}
          disabled={submitting}
        >
          {submitting && <Loader2 size={16} className="btn-spinner" />}
          {submitting ? 'Checking Availability...' : 'Confirm Reschedule'}
        </button>
      </form>
    </Modal>
  );
}
