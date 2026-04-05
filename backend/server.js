const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
    res.send('Hospital Management System API is running.');
});

// Import Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/nurse', require('./routes/nurseRoutes'));
app.use('/api/doctor', require('./routes/doctorRoutes'));
app.use('/api/lab', require('./routes/labRoutes'));
app.use('/api/pharmacy', require('./routes/pharmacyRoutes'));
app.use('/api/ipd', require('./routes/ipdRoutes'));

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
