import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  DoorOpen,
  Info,
  Loader2,
  Sparkles,
  Stethoscope
} from 'lucide-react';
import { appointmentsApi, doctorsApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { format12Hour, getTodayIso, minutesToTime, timeToMinutes } from '../utils/time';
import WeeklyCalendar from '../components/appointments/WeeklyCalendar';

const SPECIALTIES = [
  'All',
  'Cardiology',
  'Neurology',
  'Dermatology',
  'Orthopedics',
  'Pediatrics',
  'General Medicine'
];

const STEPS = [
  { id: 1, label: 'Doctor' },
  { id: 2, label: 'Date' },
  { id: 3, label: 'Time Slot' },
  { id: 4, label: 'Review' },
  { id: 5, label: 'Confirm' }
];

export default function BookAppointmentPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [specialty, setSpecialty] = useState('All');
  const [allDoctors, setAllDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');

  const [date, setDate] = useState(getTodayIso());
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(30);
  const [reason, setReason] = useState('');

  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [suggestedSlot, setSuggestedSlot] = useState(null);
  const [searchingSlot, setSearchingSlot] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [calendarRefreshKey, setCalendarRefreshKey] = useState(0);

  // Load all active doctors once
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await doctorsApi.getAll();
        if (active) setAllDoctors(res.data || []);
      } catch {
        if (active) showToast('Failed to load clinic physicians.', 'error');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [showToast]);

  // Support ?doctorId=... query parameter
  useEffect(() => {
    const docParam = searchParams.get('doctorId');
    if (!docParam || allDoctors.length === 0) return;
    const match = allDoctors.find((d) => String(d._id) === String(docParam));
    if (match) {
      setSpecialty(match.specialty);
      setSelectedDoctorId(match._id);
      setStep(2);
    }
  }, [searchParams, allDoctors]);

  const filteredDoctors = useMemo(() => {
    if (specialty === 'All') return allDoctors;
    return allDoctors.filter(
      (d) => d.specialty?.toLowerCase() === specialty.toLowerCase()
    );
  }, [allDoctors, specialty]);

  const selectedDoctor = useMemo(
    () => allDoctors.find((d) => String(d._id) === String(selectedDoctorId)) || null,
    [allDoctors, selectedDoctorId]
  );

  // Fetch booked slots whenever doctor or date changes
  const fetchAvailability = useCallback(async () => {
    if (!selectedDoctorId || !date) {
      setBookedSlots([]);
      return;
    }
    setLoadingAvailability(true);
    try {
      const res = await doctorsApi.getAvailability(selectedDoctorId, { date });
      setBookedSlots(res.bookedSlots || []);
    } catch {
      setBookedSlots([]);
    } finally {
      setLoadingAvailability(false);
    }
  }, [selectedDoctorId, date]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Determine day-of-week status for chosen date
  const dateStatus = useMemo(() => {
    if (!selectedDoctor || !date) return { valid: false, dayOfWeek: '' };
    const [y, m, d] = date.split('-').map(Number);
    const dayOfWeek = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
      weekday: 'long',
      timeZone: 'UTC'
    });
    const isWorking = selectedDoctor.workingDays?.includes(dayOfWeek);
    return { valid: Boolean(isWorking), dayOfWeek };
  }, [selectedDoctor, date]);

  // Build clickable 30-min time slots within doctor's working hours
  const timeSlots = useMemo(() => {
    if (!selectedDoctor || !dateStatus.valid) return [];
    const workStart = timeToMinutes(selectedDoctor.workingStartTime || '09:00');
    const workEnd = timeToMinutes(selectedDoctor.workingEndTime || '17:00');
    const dur = Number(duration) || 30;
    const todayIso = getTodayIso();
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const slots = [];
    for (let m = workStart; m + dur <= workEnd; m += 30) {
      const slotStart = minutesToTime(m);
      const slotEnd = minutesToTime(m + dur);
      const isPastToday = date === todayIso && m <= nowMinutes;
      const hasConflict = bookedSlots.some((b) => {
        const bStart = timeToMinutes(b.startTime);
        const bEnd = timeToMinutes(b.endTime);
        return m < bEnd && m + dur > bStart;
      });
      slots.push({
        startTime: slotStart,
        endTime: slotEnd,
        label: format12Hour(slotStart),
        disabled: isPastToday || hasConflict,
        reason: isPastToday ? 'Past' : hasConflict ? 'Occupied' : 'Available'
      });
    }
    return slots;
  }, [selectedDoctor, dateStatus.valid, duration, bookedSlots, date]);

  // Clear startTime if it becomes invalid after duration/date change
  useEffect(() => {
    if (!startTime) return;
    const match = timeSlots.find((s) => s.startTime === startTime);
    if (match && match.disabled) {
      setStartTime('');
    }
  }, [timeSlots, startTime]);

  const handleSuggestSlot = async () => {
    if (!selectedDoctorId) return;
    setSearchingSlot(true);
    try {
      const res = await doctorsApi.getNextAvailable(selectedDoctorId, date, duration);
      if (res.success && res.data) {
        setSuggestedSlot(res.data);
        showToast('Earliest available slot found on server!', 'success');
      } else {
        setSuggestedSlot(null);
        showToast(
          res.message || 'No available slot found in the next 7 days for this doctor & room.',
          'warning'
        );
      }
    } catch {
      showToast('Failed to compute next available slot.', 'error');
    } finally {
      setSearchingSlot(false);
    }
  };

  const handleUseSuggestedSlot = () => {
    if (!suggestedSlot) return;
    setDate(suggestedSlot.date);
    setStartTime(suggestedSlot.startTime);
    setDuration(suggestedSlot.duration || 30);
    setStep(3);
    showToast('Applied recommended slot!', 'info');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId || !date || !startTime || !reason.trim()) {
      showToast('Please complete all booking details and provide a reason.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await appointmentsApi.create({
        doctorId: selectedDoctorId,
        date,
        startTime,
        duration: Number(duration),
        reason: reason.trim()
      });
      const allocatedRoom = res.data?.room?.roomNumber ? `in ${res.data.room.roomNumber}` : '';
      showToast(`Appointment confirmed ${allocatedRoom}! Consultation room allocated.`, 'success');
      setCalendarRefreshKey((k) => k + 1);
      navigate('/patient-dashboard');
    } catch (err) {
      showToast(err.message || 'Booking conflict: Slot unavailable.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const endTimeDisplay = startTime
    ? format12Hour(minutesToTime(timeToMinutes(startTime) + Number(duration)))
    : '';

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <CalendarPlus size={26} /> Book Consultation
          </h1>
          <p className="page-subtitle">
            Follow the 5-step scheduler to reserve a conflict-free doctor and consultation room.
          </p>
        </div>
      </div>

      {/* 5-Step Progress Stepper */}
      <div className="card stepper-bar" role="navigation" aria-label="Booking steps">
        {STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isCompleted = step > s.id;
          const canJump =
            s.id === 1 ||
            (s.id === 2 && Boolean(selectedDoctorId)) ||
            (s.id === 3 && Boolean(selectedDoctorId && date)) ||
            (s.id >= 4 && Boolean(selectedDoctorId && date && startTime));

          return (
            <button
              key={s.id}
              type="button"
              disabled={!canJump}
              className={`stepper-item ${isCurrent ? 'current' : ''} ${isCompleted ? 'completed' : ''}`}
              onClick={() => canJump && setStep(s.id)}
            >
              <span className="stepper-circle">
                {isCompleted ? <Check size={14} /> : s.id}
              </span>
              <span className="stepper-label">{s.label}</span>
            </button>
          );
        })}
      </div>

      <div className="booking-grid">
        {/* Left: Step Panel */}
        <div className="card booking-step-panel">
          {step === 1 && (
            <div className="fade-in">
              <h2 className="step-panel-title">1. Select a Doctor or Specialty</h2>
              <p className="step-panel-subtitle">
                Filter by specialty and choose your preferred physician.
              </p>

              <div className="specialty-pills">
                {SPECIALTIES.map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    className={`pill-filter-btn ${specialty === spec ? 'active' : ''}`}
                    onClick={() => setSpecialty(spec)}
                  >
                    {spec}
                  </button>
                ))}
              </div>

              {loadingDoctors ? (
                <p className="muted-copy">Loading doctors...</p>
              ) : filteredDoctors.length === 0 ? (
                <p className="muted-copy">No doctors available in this specialty.</p>
              ) : (
                <div className="selectable-doctor-grid">
                  {filteredDoctors.map((doc) => {
                    const isSelected = String(selectedDoctorId) === String(doc._id);
                    return (
                      <button
                        key={doc._id}
                        type="button"
                        className={`selectable-doctor-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedDoctorId(doc._id);
                          setStartTime('');
                          setSuggestedSlot(null);
                        }}
                      >
                        <div className="selectable-doc-top">
                          <strong>{doc.name}</strong>
                          {isSelected && <CheckCircle2 size={17} />}
                        </div>
                        <div className="selectable-doc-spec">
                          <Stethoscope size={13} /> {doc.specialty} • {doc.experience || 0} yrs
                        </div>
                        <div className="selectable-doc-meta">
                          <span>
                            <Clock size={12} /> {format12Hour(doc.workingStartTime)} –{' '}
                            {format12Hour(doc.workingEndTime)}
                          </span>
                          <span>
                            <DoorOpen size={12} /> {doc.assignedRoom?.roomNumber || 'Auto Room'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="step-footer-actions">
                <span />
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!selectedDoctorId}
                  onClick={() => setStep(2)}
                >
                  Continue to Date <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-in">
              <h2 className="step-panel-title">2. Choose an Available Date</h2>
              <p className="step-panel-subtitle">
                Pick a consultation date matching {selectedDoctor?.name}&apos;s working days.
              </p>

              <div className="form-stack" style={{ marginTop: '1rem' }}>
                <div className="working-days-note">
                  <strong>Working Days:</strong> {(selectedDoctor?.workingDays || []).join(', ')}
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="wizard-date" className="form-label">
                      Consultation Date *
                    </label>
                    <input
                      id="wizard-date"
                      type="date"
                      className="form-control"
                      min={getTodayIso()}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setStartTime('');
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="wizard-duration" className="form-label">
                      Duration
                    </label>
                    <select
                      id="wizard-duration"
                      className="form-control"
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                    >
                      <option value={30}>30 Minutes</option>
                      <option value={45}>45 Minutes</option>
                      <option value={60}>60 Minutes (1 Hour)</option>
                    </select>
                  </div>
                </div>

                {!dateStatus.valid && (
                  <div className="alert-banner alert-error">
                    <AlertTriangle size={17} />
                    <span>
                      {selectedDoctor?.name} does not consult on {dateStatus.dayOfWeek}s. Please pick
                      another date or use &ldquo;Suggest Next Available Slot&rdquo;.
                    </span>
                  </div>
                )}
              </div>

              <div className="step-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!date || !dateStatus.valid}
                  onClick={() => setStep(3)}
                >
                  Select Time Slot <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="fade-in">
              <h2 className="step-panel-title">3. Select a Time Slot</h2>
              <p className="step-panel-subtitle">
                Available {duration}-minute slots for {selectedDoctor?.name} on {date}.
              </p>

              {loadingAvailability ? (
                <p className="muted-copy" style={{ marginTop: '1rem' }}>
                  Checking live doctor &amp; room availability...
                </p>
              ) : timeSlots.length === 0 ? (
                <div className="alert-banner alert-info" style={{ marginTop: '1rem' }}>
                  <Info size={17} />
                  <span>
                    No slots match this date/duration. Try another date or click &ldquo;Suggest Next
                    Available Slot&rdquo;.
                  </span>
                </div>
              ) : (
                <div className="time-slot-grid">
                  {timeSlots.map((slot) => {
                    const isSelected = startTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={slot.disabled}
                        className={`time-slot-chip ${isSelected ? 'selected' : ''} ${slot.disabled ? 'occupied' : ''}`}
                        onClick={() => setStartTime(slot.startTime)}
                      >
                        <span className="slot-chip-time">{slot.label}</span>
                        <span className="slot-chip-state">{slot.reason}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="step-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!startTime}
                  onClick={() => setStep(4)}
                >
                  Review Details <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="fade-in">
              <h2 className="step-panel-title">4. Reason &amp; Review Details</h2>
              <p className="step-panel-subtitle">
                Describe the reason for your visit and verify your appointment details.
              </p>

              <div className="review-summary-box">
                <div>
                  <span>Patient</span>
                  <strong>{user?.name}</strong>
                </div>
                <div>
                  <span>Doctor</span>
                  <strong>
                    {selectedDoctor?.name} ({selectedDoctor?.specialty})
                  </strong>
                </div>
                <div>
                  <span>Date &amp; Time</span>
                  <strong>
                    {date} • {format12Hour(startTime)} – {endTimeDisplay} ({duration} mins)
                  </strong>
                </div>
                <div>
                  <span>Default Room</span>
                  <strong>
                    {selectedDoctor?.assignedRoom?.roomNumber || 'Auto-Allocated Compatible Room'}
                  </strong>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label htmlFor="wizard-reason" className="form-label">
                  Reason for Consultation *
                </label>
                <textarea
                  id="wizard-reason"
                  className="form-control"
                  rows={3}
                  placeholder="Describe symptoms or purpose of visit (e.g. Regular heart checkup)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                />
              </div>

              <div className="step-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!reason.trim()}
                  onClick={() => setStep(5)}
                >
                  Proceed to Confirm <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <form onSubmit={handleConfirmBooking} className="fade-in">
              <h2 className="step-panel-title">5. Confirm Booking</h2>
              <p className="step-panel-subtitle">
                Submit your request to run the server-side dual-resource conflict lock and assign
                your consultation room.
              </p>

              <div className="review-summary-box" style={{ marginTop: '1rem' }}>
                <div>
                  <span>Physician</span>
                  <strong>{selectedDoctor?.name}</strong>
                </div>
                <div>
                  <span>Specialty</span>
                  <strong>{selectedDoctor?.specialty}</strong>
                </div>
                <div>
                  <span>Schedule</span>
                  <strong>
                    {date} • {format12Hour(startTime)} – {endTimeDisplay}
                  </strong>
                </div>
                <div>
                  <span>Reason</span>
                  <strong>{reason}</strong>
                </div>
              </div>

              <div className="step-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setStep(4)}>
                  <ArrowLeft size={16} /> Edit Details
                </button>
                <button
                  type="submit"
                  className={`btn btn-primary btn-lg ${submitting ? 'btn-loading' : ''}`}
                  disabled={!reason.trim() || submitting}
                >
                  {submitting ? <Loader2 size={18} className="btn-spinner" /> : <CalendarCheck size={18} />}
                  {submitting ? 'Reserving Slot & Allocating Room...' : 'Confirm Booking Request'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right: Conflict Search Engine */}
        <aside className="card conflict-panel">
          <div className="conflict-panel-header">
            <Cpu size={18} />
            <h3>Conflict Search Engine</h3>
          </div>
          <p className="conflict-panel-desc">
            Simultaneously validates physician availability and compatible consultation room
            capacity in real time.
          </p>

          <div
            className={`availability-box ${
              startTime && dateStatus.valid
                ? 'availability-available'
                : !dateStatus.valid && selectedDoctor
                  ? 'availability-conflict'
                  : 'availability-neutral'
            }`}
          >
            <div className="availability-title-row">
              {startTime && dateStatus.valid ? (
                <>
                  <CheckCircle2 size={18} />
                  <strong>Slot Ready to Reserve</strong>
                </>
              ) : !dateStatus.valid && selectedDoctor ? (
                <>
                  <AlertTriangle size={18} />
                  <strong>Doctor Off Duty</strong>
                </>
              ) : (
                <>
                  <Info size={18} />
                  <strong>Live Verification Active</strong>
                </>
              )}
            </div>
            <p>
              {startTime && dateStatus.valid
                ? `${selectedDoctor?.name} and a compatible consultation room are open for ${format12Hour(startTime)} – ${endTimeDisplay} on ${date}.`
                : selectedDoctor
                  ? `${selectedDoctor.name} • ${selectedDoctor.assignedRoom?.roomNumber || 'Compatible Room'}. Pick a working date & free slot.`
                  : 'Select a doctor to inspect live slot availability.'}
            </p>
          </div>

          <button
            type="button"
            className={`btn btn-soft btn-block ${searchingSlot ? 'btn-loading' : ''}`}
            disabled={!selectedDoctorId || searchingSlot}
            onClick={handleSuggestSlot}
            style={{ marginTop: '1rem' }}
          >
            {searchingSlot ? <Loader2 size={16} className="btn-spinner" /> : <Sparkles size={16} />}
            {searchingSlot ? 'Searching Earliest Slot...' : 'Suggest Next Available Slot'}
          </button>

          {suggestedSlot && (
            <div className="suggested-slot-card fade-in">
              <div className="suggested-slot-eyebrow">Recommended Slot</div>
              <div className="suggested-slot-time">
                <Clock size={16} /> {suggestedSlot.formattedStart} – {suggestedSlot.formattedEnd}
              </div>
              <div className="suggested-slot-meta">
                {suggestedSlot.dayOfWeek}, {suggestedSlot.date} ({suggestedSlot.room?.roomNumber})
              </div>
              <div className="suggested-slot-badges">
                <span>Doctor Available ✓</span>
                <span>Room Available ✓</span>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm btn-block"
                onClick={handleUseSuggestedSlot}
              >
                Use This Recommended Slot
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Live Weekly Schedule */}
      <div className="card" style={{ marginTop: '2rem' }}>
        {selectedDoctorId ? (
          <WeeklyCalendar
            doctorId={selectedDoctorId}
            workingDays={selectedDoctor?.workingDays}
            refreshKey={calendarRefreshKey}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
            <Calendar size={26} style={{ marginBottom: '0.4rem', opacity: 0.6 }} />
            <p>Select a doctor above to view their live weekly consultation schedule.</p>
          </div>
        )}
      </div>
    </div>
  );
}
