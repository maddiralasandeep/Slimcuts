const express = require('express');
const { query } = require('../db');

const router = express.Router();

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
];

router.get('/availability', async (req, res) => {
  const { stylistId, date } = req.query;

  if (!stylistId || !date) {
    return res.status(400).json({ error: 'stylistId and date are required' });
  }

  try {
    const { rows } = await query(
      `SELECT appointment_time::text FROM appointments
       WHERE stylist_id = $1 AND appointment_date = $2 AND status != 'cancelled'`,
      [stylistId, date]
    );

    const booked = new Set(rows.map((r) => r.appointment_time.slice(0, 5)));
    const available = TIME_SLOTS.filter((slot) => !booked.has(slot));

    res.json({ date, stylistId: parseInt(stylistId, 10), available });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
});

router.post('/', async (req, res) => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    serviceId,
    stylistId,
    appointmentDate,
    appointmentTime,
    notes,
  } = req.body;

  if (!customerName || !customerEmail || !customerPhone || !serviceId || !stylistId || !appointmentDate || !appointmentTime) {
    return res.status(400).json({ error: 'All required fields must be provided' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(customerEmail)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  if (!TIME_SLOTS.includes(appointmentTime)) {
    return res.status(400).json({ error: 'Invalid appointment time' });
  }

  const today = new Date().toISOString().split('T')[0];
  if (appointmentDate < today) {
    return res.status(400).json({ error: 'Cannot book appointments in the past' });
  }

  try {
    const { rows } = await query(
      `INSERT INTO appointments
        (customer_name, customer_email, customer_phone, service_id, stylist_id, appointment_date, appointment_time, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, customer_name, appointment_date, appointment_time, status`,
      [
        customerName.trim(),
        customerEmail.trim().toLowerCase(),
        customerPhone.trim(),
        serviceId,
        stylistId,
        appointmentDate,
        appointmentTime,
        notes?.trim() || null,
      ]
    );

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: rows[0],
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'This time slot is no longer available' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

module.exports = router;
