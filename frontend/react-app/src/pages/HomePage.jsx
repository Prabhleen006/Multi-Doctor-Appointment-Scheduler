import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  DoorOpen,
  History,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';
import { doctorsApi, reviewsApi } from '../services/api';
import DoctorCard from '../components/doctors/DoctorCard';
import { SkeletonCardGrid } from '../components/common/SkeletonLoader';
import FloatingOrbs from '../components/common/FloatingOrbs';
import ScrollReveal from '../components/common/ScrollReveal';

const STEPS = [
  {
    num: '01',
    title: 'Choose Your Doctor',
    text: 'Select from our 10 predefined clinic doctors across Cardiology, Neurology, Dermatology, Orthopedics, Pediatrics, or General Medicine.'
  },
  {
    num: '02',
    title: 'Select Appointment',
    text: 'Pick your preferred date, start time, visit duration, and view the automatically matched consultation room.'
  },
  {
    num: '03',
    title: 'Smart Conflict Detection',
    text: 'The interval algorithm checks doctor & room schedules simultaneously to ensure zero double-bookings.'
  },
  {
    num: '04',
    title: 'Get Confirmation',
    text: 'Doctor reviews and approves your request. Track live status updates and leave post-visit feedback.'
  }
];

const FEATURES = [
  {
    icon: Clock,
    title: 'Smart Scheduling',
    text: 'Find suitable appointment slots instantly based on real-time doctor availability calendars.'
  },
  {
    icon: ShieldCheck,
    title: 'Conflict Prevention',
    text: 'Mathematical interval validation eliminates overlapping doctor and room bookings automatically.'
  },
  {
    icon: UserCheck,
    title: 'Doctor Approval',
    text: 'Doctors can conveniently approve or reject incoming patient requests from their dashboard.'
  },
  {
    icon: History,
    title: 'Appointment History',
    text: 'Patients and doctors can access structured history logs of all upcoming, completed, and past visits.'
  },
  {
    icon: Star,
    title: 'Experience & Reviews',
    text: 'Patients can rate consultation experiences 1 to 5 stars and share verified written feedback.'
  },
  {
    icon: SearchCheck,
    title: 'Next Available Slot',
    text: 'Linear search algorithm scans up to 7 consecutive days to suggest the earliest conflict-free slot.'
  }
];

export default function HomePage() {
  const [doctors, setDoctors] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [docRes, revRes] = await Promise.all([doctorsApi.getAll(), reviewsApi.getAll()]);
        if (active) {
          setDoctors(docRes.data || []);
          setReviews(revRes.data || []);
        }
      } catch {
        // Gracefully show empty state if backend is offline
      } finally {
        if (active) setLoadingDoctors(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialty).filter(Boolean)));
    return ['All', ...unique];
  }, [doctors]);

  const visibleDoctors = useMemo(() => {
    if (selectedSpecialty === 'All') return doctors;
    return doctors.filter((d) => d.specialty === selectedSpecialty);
  }, [doctors, selectedSpecialty]);

  return (
    <div>
      {/* Hero Section with Floating Pastel Orbs */}
      <section className="hero-section">
        <FloatingOrbs variant="hero" />
        <div className="container hero-grid">
          <div className="hero-content fade-in">
            <span className="hero-badge">
              <ShieldCheck size={15} /> Zero Conflict Booking Engine
            </span>
            <h1 className="hero-title">
              Smart Scheduling.
              <span>Better Healthcare.</span>
            </h1>
            <p className="hero-subtitle">
              Our intelligent platform connects patients with 10 leading medical specialists while
              eliminating double-booking conflicts across doctors and consultation rooms.
            </p>

            <div className="hero-cta-row">
              <Link to="/book-appointment" className="btn btn-primary btn-lg">
                <CalendarCheck size={18} /> Book an Appointment
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Login
              </Link>
              <Link to="/signup" className="btn btn-soft btn-lg">
                <UserPlus size={18} /> Sign Up
              </Link>
            </div>

            <div className="hero-stats-row">
              <div className="hero-stat-item">
                <strong>10</strong>
                <span>Predefined Specialists</span>
              </div>
              <div className="hero-stat-item">
                <strong>100%</strong>
                <span>Conflict Free</span>
              </div>
              <div className="hero-stat-item">
                <strong>7-Day</strong>
                <span>Auto Slot Search</span>
              </div>
            </div>
          </div>

          <ScrollReveal variant="fade-right" delay={100}>
            <div className="card card-hoverable hero-preview-card">
              <div className="hero-preview-header">
                <div>
                  <h4>Appointment Verification</h4>
                  <p>Cardiology Suite • Room 101</p>
                </div>
                <span className="status-badge status-approved">
                  <CheckCircle2 size={13} /> Live Check
                </span>
              </div>

              <div className="hero-preview-details">
                <div className="hero-preview-line">
                  <span>
                    <strong>Doctor:</strong> Dr. Ananya Sharma
                  </span>
                  <span className="text-ok">Available ✓</span>
                </div>
                <div className="hero-preview-line">
                  <span>
                    <strong>Room:</strong> Room 101
                  </span>
                  <span className="text-ok">Available ✓</span>
                </div>
                <div className="hero-preview-line">
                  <span>
                    <strong>Slot:</strong> 10:30 AM – 11:00 AM
                  </span>
                  <span className="status-badge status-approved">Approved</span>
                </div>
              </div>

              <div className="callout-box callout-warn">
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>Conflict Prevented:</strong> Detected overlapping booking attempt at 10:15 AM.
                  System safeguarded room capacity.
                </span>
              </div>

              <div className="callout-box callout-info">
                <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>Suggested Slot Found:</strong> Automatically recommended 10:30 AM slot on
                  same day.
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* About Platform */}
      <section className="section-band section-alt">
        <div className="container">
          <div className="section-header">
            <ScrollReveal variant="fade-up">
              <span className="section-tag">About The Platform</span>
              <h2 className="section-title">What is our platform?</h2>
            </ScrollReveal>
            <ScrollReveal variant="fade-up" delay={90}>
              <p className="section-subtitle">
                Multi-Doctor Appointment Conflict Scheduler is a smart clinic appointment management
                platform that helps patients book appointments while preventing double-booking of
                doctors and consultation rooms.
              </p>
            </ScrollReveal>
          </div>

          <div className="grid-2" style={{ alignItems: 'stretch' }}>
            <div className="stack-md">
              <ScrollReveal variant="fade-up" delay={40}>
                <div className="card card-hoverable">
                  <h3 className="feature-heading">
                    <Users size={18} /> Doctor Availability Safeguard
                  </h3>
                  <p className="muted-copy">
                    Verifies individual physician working hours and existing appointments across our 10
                    predefined clinic doctors to guarantee zero double-bookings.
                  </p>
                </div>
              </ScrollReveal>
              <ScrollReveal variant="fade-up" delay={110}>
                <div className="card card-hoverable">
                  <h3 className="feature-heading">
                    <DoorOpen size={18} /> Consultation Room Conflict Checks
                  </h3>
                  <p className="muted-copy">
                    Calculates room occupancies across medical specialties, ensuring diagnostic suites
                    and examination rooms are never double-booked.
                  </p>
                </div>
              </ScrollReveal>
              <ScrollReveal variant="fade-up" delay={180}>
                <div className="card card-hoverable">
                  <h3 className="feature-heading">
                    <Sparkles size={18} /> Earliest Next Available Slot Finder
                  </h3>
                  <p className="muted-copy">
                    If a requested slot is occupied, our algorithm scans up to 7 days forward to
                    automatically present the earliest available slot for both doctor and room.
                  </p>
                </div>
              </ScrollReveal>
            </div>

            <ScrollReveal variant="fade-right" delay={120} style={{ display: 'flex' }}>
              <div className="card highlight-plum-card" style={{ width: '100%' }}>
                <h3>Key System Highlights</h3>
                <ul className="highlight-list">
                  <li>
                    <CheckCircle2 size={18} /> Checks doctor availability in real-time.
                  </li>
                  <li>
                    <CheckCircle2 size={18} /> Checks consultation room availability.
                  </li>
                  <li>
                    <CheckCircle2 size={18} /> Prevents overlapping time intervals.
                  </li>
                  <li>
                    <CheckCircle2 size={18} /> Suggests next available appointment slots.
                  </li>
                  <li>
                    <CheckCircle2 size={18} /> Predefined list of 10 registered clinic doctors.
                  </li>
                  <li>
                    <CheckCircle2 size={18} /> Patients track live status &amp; submit reviews.
                  </li>
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section-band">
        <div className="container">
          <div className="section-header">
            <ScrollReveal variant="fade-up">
              <span className="section-tag">Step-By-Step Workflow</span>
              <h2 className="section-title">How It Works</h2>
            </ScrollReveal>
            <ScrollReveal variant="fade-up" delay={90}>
              <p className="section-subtitle">
                A seamless 4-step process designed for patients and medical staff.
              </p>
            </ScrollReveal>
          </div>

          <div className="grid-4">
            {STEPS.map((step, idx) => (
              <ScrollReveal key={step.num} variant="fade-up" delay={idx * 70} style={{ display: 'flex' }}>
                <div className="card card-hoverable step-card" style={{ width: '100%' }}>
                  <span className="step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p className="muted-copy">{step.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="section-band section-alt">
        <div className="container">
          <div className="section-header">
            <ScrollReveal variant="fade-up">
              <span className="section-tag">Core Features</span>
              <h2 className="section-title">Built for Modern Healthcare</h2>
            </ScrollReveal>
            <ScrollReveal variant="fade-up" delay={90}>
              <p className="section-subtitle">
                Everything you need for seamless clinic operations and patient experience.
              </p>
            </ScrollReveal>
          </div>

          <div className="grid-3">
            {FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <ScrollReveal key={f.title} variant="fade-up" delay={(idx % 3) * 75} style={{ display: 'flex' }}>
                  <div className="card card-hoverable" style={{ width: '100%' }}>
                    <div className="feature-icon-box">
                      <Icon size={20} />
                    </div>
                    <h3 style={{ marginBottom: '0.45rem', fontSize: '1.08rem' }}>{f.title}</h3>
                    <p className="muted-copy">{f.text}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Medical Team */}
      <section className="section-band section-band-relative">
        <FloatingOrbs variant="subtle" />
        <div className="container">
          <div className="section-header">
            <ScrollReveal variant="fade-up">
              <span className="section-tag">Predefined Specialists</span>
              <h2 className="section-title">
                Our Medical Team ({doctors.length || 10} Clinic Doctors)
              </h2>
            </ScrollReveal>
            <ScrollReveal variant="fade-up" delay={90}>
              <p className="section-subtitle">
                Predefined medical specialists available for consultation appointments.
              </p>
            </ScrollReveal>
          </div>

          {!loadingDoctors && specialties.length > 1 && (
            <ScrollReveal variant="fade-up" delay={120}>
              <div className="specialty-pills center-pills" style={{ marginBottom: '2rem' }}>
                {specialties.map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    className={`pill-filter-btn ${selectedSpecialty === spec ? 'active' : ''}`}
                    onClick={() => setSelectedSpecialty(spec)}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </ScrollReveal>
          )}

          {loadingDoctors ? (
            <SkeletonCardGrid count={6} columns={3} />
          ) : visibleDoctors.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
              No active doctors found. Run the database seed script or start Express backend.
            </div>
          ) : (
            <div className="grid-3">
              {visibleDoctors.map((doc, idx) => (
                <ScrollReveal
                  key={doc._id || doc.id}
                  variant="fade-up"
                  delay={(idx % 3) * 70}
                  style={{ display: 'flex' }}
                >
                  <DoctorCard doctor={doc} reviews={reviews} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
