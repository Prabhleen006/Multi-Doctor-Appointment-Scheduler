import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { doctorsApi } from '../../services/api';
import { format12Hour, getTodayIso } from '../../utils/time';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DEFAULT_WORKING_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getMonday(dateInput) {
  const d = new Date(dateInput);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function WeeklyCalendar({
  doctorId = null,
  appointments: propAppointments = null,
  workingDays: propWorkingDays = DEFAULT_WORKING_DAYS,
  refreshKey = 0
}) {
  const [currentMonday, setCurrentMonday] = useState(() => getMonday(new Date()));
  const [fetchedSlots, setFetchedSlots] = useState([]);
  const [workingDays, setWorkingDays] = useState(propWorkingDays || DEFAULT_WORKING_DAYS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (propWorkingDays && propWorkingDays.length > 0) {
      setWorkingDays(propWorkingDays);
    }
  }, [propWorkingDays]);

  const weekDays = useMemo(() => {
    return DAY_NAMES.map((dayName, idx) => {
      const dateObj = new Date(currentMonday);
      dateObj.setDate(dateObj.getDate() + idx);
      return {
        dayName,
        shortDay: dayName.slice(0, 3),
        dateObj,
        dateIso: toIsoDate(dateObj),
        dayNum: dateObj.getDate()
      };
    });
  }, [currentMonday]);

  const loadAvailability = useCallback(async () => {
    if (!doctorId || propAppointments !== null) return;
    setLoading(true);
    try {
      const startDate = weekDays[0].dateIso;
      const endDate = weekDays[6].dateIso;
      const res = await doctorsApi.getAvailability(doctorId, { startDate, endDate });
      if (res?.doctor?.workingDays) {
        setWorkingDays(res.doctor.workingDays);
      }
      setFetchedSlots(res?.bookedSlots || []);
    } catch {
      setFetchedSlots([]);
    } finally {
      setLoading(false);
    }
  }, [doctorId, propAppointments, weekDays]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability, refreshKey]);

  const activeAppointments = propAppointments !== null ? propAppointments : fetchedSlots;
  const todayIso = getTodayIso();

  const sunday = weekDays[6].dateObj;
  const weekRangeTitle = `${currentMonday.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })} – ${sunday.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })}`;

  const handlePrev = () => {
    const next = new Date(currentMonday);
    next.setDate(next.getDate() - 7);
    setCurrentMonday(next);
  };

  const handleNext = () => {
    const next = new Date(currentMonday);
    next.setDate(next.getDate() + 7);
    setCurrentMonday(next);
  };

  const handleToday = () => {
    setCurrentMonday(getMonday(new Date()));
  };

  return (
    <div className="weekly-calendar">
      <div className="calendar-header">
        <div>
          <h3 className="calendar-title">
            <Calendar size={18} />
            <span>Weekly Schedule Overview</span>
          </h3>
          <p className="calendar-subtitle">
            {weekRangeTitle} {loading ? '• Syncing...' : ''}
          </p>
        </div>
        <div className="calendar-nav-btns">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handlePrev}>
            <ChevronLeft size={15} /> Prev
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleToday}>
            Today
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleNext}>
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div key={weekRangeTitle} className="calendar-grid-7 calendar-week-fade">
        {weekDays.map((day) => {
          const isToday = day.dateIso === todayIso;
          const isWorking = workingDays.includes(day.dayName);
          const dayAppts = (activeAppointments || []).filter(
            (a) => a.date === day.dateIso && a.status !== 'Cancelled' && a.status !== 'Rejected'
          );

          return (
            <div
              key={day.dateIso}
              className={`calendar-day-col ${isToday ? 'is-today' : ''} ${!isWorking ? 'is-off-duty' : ''}`}
            >
              <div className="calendar-day-head">
                <span className="calendar-day-name">{day.shortDay}</span>
                <span className="calendar-day-num">{day.dayNum}</span>
              </div>

              <div className="calendar-day-body">
                {dayAppts.length === 0 ? (
                  <p className="calendar-empty-note">
                    {isWorking ? 'No booked slots' : 'Off duty'}
                  </p>
                ) : (
                  dayAppts.map((a) => (
                    <div key={a._id || `${a.date}-${a.startTime}`} className={`calendar-slot-item status-${(a.status || 'Approved').toLowerCase()}`}>
                      <div className="calendar-slot-time">
                        <Clock size={11} /> {format12Hour(a.startTime)}
                      </div>
                      <div className="calendar-slot-party">
                        {a.patient?.name || a.doctor?.name || a.room?.roomNumber || a.reason || 'Reserved Slot'}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
