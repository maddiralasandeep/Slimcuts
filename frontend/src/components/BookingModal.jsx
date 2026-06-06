import { useState, useEffect } from 'react';
import { getServices, getStylists, getAvailability, bookAppointment } from '../api';

const STEPS = ['Service', 'Stylist & Time', 'Your Details'];

export default function BookingModal({ onClose }) {
  const [step, setStep] = useState(0);
  const [services, setServices] = useState([]);
  const [stylists, setStylists] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const [form, setForm] = useState({
    serviceId: '',
    stylistId: '',
    appointmentDate: '',
    appointmentTime: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    notes: '',
  });

  useEffect(() => {
    Promise.all([getServices(), getStylists()])
      .then(([s, st]) => {
        setServices(s);
        setStylists(st);
      })
      .catch(() => setError('Unable to load booking options. Please try again.'));
  }, []);

  useEffect(() => {
    if (!form.stylistId || !form.appointmentDate) {
      setAvailableSlots([]);
      return;
    }

    setLoading(true);
    getAvailability(form.stylistId, form.appointmentDate)
      .then((data) => setAvailableSlots(data.available))
      .catch(() => setError('Unable to load available times.'))
      .finally(() => setLoading(false));
  }, [form.stylistId, form.appointmentDate]);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
    if (field === 'stylistId' || field === 'appointmentDate') {
      setForm((prev) => ({ ...prev, appointmentTime: '' }));
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  const canProceed = () => {
    if (step === 0) return !!form.serviceId;
    if (step === 1) return form.stylistId && form.appointmentDate && form.appointmentTime;
    return form.customerName && form.customerEmail && form.customerPhone;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await bookAppointment({
        serviceId: parseInt(form.serviceId, 10),
        stylistId: parseInt(form.stylistId, 10),
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        notes: form.notes,
      });
      setSuccess(result.appointment);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectedService = services.find((s) => s.id === parseInt(form.serviceId, 10));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Book Appointment</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="modal-body">
          {success ? (
            <div className="form-success">
              <div className="check">✓</div>
              <h3>You're all set!</h3>
              <p>
                Your appointment is confirmed for{' '}
                <strong>{success.appointment_date}</strong> at{' '}
                <strong>{success.appointment_time?.slice(0, 5)}</strong>.
              </p>
              <p style={{ marginTop: '1rem' }}>
                A confirmation has been noted for {form.customerEmail}.
              </p>
              <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={onClose}>
                Done
              </button>
            </div>
          ) : (
            <>
              <div className="step-indicator">
                {STEPS.map((_, i) => (
                  <div key={i} className={`step-dot ${i <= step ? 'active' : ''}`} />
                ))}
              </div>

              {error && <div className="form-error">{error}</div>}

              {step === 0 && (
                <div className="form-group">
                  <label>Select a service</label>
                  <select
                    value={form.serviceId}
                    onChange={(e) => update('serviceId', e.target.value)}
                  >
                    <option value="">Choose a service...</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — ${parseFloat(s.price).toFixed(0)} ({s.duration_minutes} min)
                      </option>
                    ))}
                  </select>
                  {selectedService && (
                    <p className="meta" style={{ marginTop: '0.5rem' }}>
                      {selectedService.description}
                    </p>
                  )}
                </div>
              )}

              {step === 1 && (
                <>
                  <div className="form-group">
                    <label>Choose your stylist</label>
                    <select
                      value={form.stylistId}
                      onChange={(e) => update('stylistId', e.target.value)}
                    >
                      <option value="">Select a stylist...</option>
                      {stylists.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name} — {st.specialty}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Date</label>
                    <input
                      type="date"
                      min={minDate}
                      value={form.appointmentDate}
                      onChange={(e) => update('appointmentDate', e.target.value)}
                    />
                  </div>
                  {form.stylistId && form.appointmentDate && (
                    <div className="form-group">
                      <label>Available times</label>
                      {loading ? (
                        <p className="no-slots">Loading times...</p>
                      ) : availableSlots.length === 0 ? (
                        <p className="no-slots">No available slots for this date. Try another day.</p>
                      ) : (
                        <div className="time-slots">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              className={`time-slot ${form.appointmentTime === slot ? 'selected' : ''}`}
                              onClick={() => update('appointmentTime', slot)}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <div className="form-group">
                    <label>Full name</label>
                    <input
                      type="text"
                      placeholder="Jane Smith"
                      value={form.customerName}
                      onChange={(e) => update('customerName', e.target.value)}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        placeholder="jane@email.com"
                        value={form.customerEmail}
                        onChange={(e) => update('customerEmail', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        type="tel"
                        placeholder="(555) 123-4567"
                        value={form.customerPhone}
                        onChange={(e) => update('customerPhone', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Notes (optional)</label>
                    <textarea
                      rows={3}
                      placeholder="Any special requests..."
                      value={form.notes}
                      onChange={(e) => update('notes', e.target.value)}
                    />
                  </div>
                  <p className="meta" style={{ fontSize: '0.85rem' }}>
                    No account required. We'll use your contact info for appointment reminders only.
                  </p>
                </>
              )}
            </>
          )}
        </div>

        {!success && (
          <div className="modal-footer">
            {step > 0 && (
              <button
                className="btn btn-outline"
                style={{ marginRight: '0.75rem' }}
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </button>
            )}
            {step < 2 ? (
              <button
                className="btn btn-primary"
                disabled={!canProceed()}
                onClick={() => setStep((s) => s + 1)}
              >
                Continue
              </button>
            ) : (
              <button
                className="btn btn-primary"
                disabled={!canProceed() || loading}
                onClick={handleSubmit}
              >
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
