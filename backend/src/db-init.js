require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

async function init() {
  const schema = fs.readFileSync(path.join(__dirname, '../schema.sql'), 'utf8');
  await pool.query(schema);

  const { rows: serviceCount } = await pool.query('SELECT COUNT(*) FROM services');
  if (parseInt(serviceCount[0].count, 10) === 0) {
    await pool.query(`
      INSERT INTO services (name, description, duration_minutes, price) VALUES
        ('Classic Haircut', 'Precision cut tailored to your style', 45, 35.00),
        ('Blowout & Style', 'Wash, blow-dry, and professional styling', 60, 45.00),
        ('Color & Highlights', 'Full color or partial highlights', 120, 95.00),
        ('Beard Trim', 'Shape and trim with hot towel finish', 30, 25.00),
        ('Kids Cut', 'Haircut for children under 12', 30, 22.00)
    `);
    console.log('Seeded services');
  }

  const { rows: stylistCount } = await pool.query('SELECT COUNT(*) FROM stylists');
  if (parseInt(stylistCount[0].count, 10) === 0) {
    await pool.query(`
      INSERT INTO stylists (name, specialty, bio) VALUES
        ('Maya Chen', 'Color specialist', '10+ years creating vibrant, natural-looking color.'),
        ('Jordan Blake', 'Men''s grooming', 'Expert in fades, classic cuts, and beard styling.'),
        ('Sofia Rivera', 'Cuts & styling', 'Known for layered cuts and event-ready blowouts.')
    `);
    console.log('Seeded stylists');
  }

  console.log('Database initialized successfully');
  await pool.end();
}

init().catch((err) => {
  console.error('Database init failed:', err);
  process.exit(1);
});
