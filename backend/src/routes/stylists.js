const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT id, name, specialty, bio FROM stylists ORDER BY name'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stylists' });
  }
});

module.exports = router;
