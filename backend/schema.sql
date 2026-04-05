CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Receptionist', 'Nurse', 'Doctor', 'LabTechnician', 'Pharmacist') NOT NULL,
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT,
    gender ENUM('Male', 'Female', 'Other'),
    contact VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    doctor_id INT,
    status ENUM('Scheduled', 'VitalsTaken', 'Consulted', 'LabPending', 'LabCompleted', 'IPD', 'Discharged') DEFAULT 'Scheduled',
    appointment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id)
);

CREATE TABLE IF NOT EXISTS vitals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT,
    bp VARCHAR(20),
    pulse INT,
    temperature DECIMAL(5,2),
    weight DECIMAL(5,2),
    nurse_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id)
);

CREATE TABLE IF NOT EXISTS consultations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT,
    doctor_id INT,
    symptoms TEXT,
    diagnosis TEXT,
    treatment_plan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    consultation_id INT,
    medicine_name VARCHAR(255),
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration VARCHAR(100),
    quantity INT DEFAULT 1,
    FOREIGN KEY (consultation_id) REFERENCES consultations(id)
);

CREATE TABLE IF NOT EXISTS lab_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT,
    test_name VARCHAR(255),
    status ENUM('Pending', 'Completed') DEFAULT 'Pending',
    result TEXT,
    technician_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id),
    FOREIGN KEY (technician_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS wards (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    total_beds INT,
    available_beds INT
);

CREATE TABLE IF NOT EXISTS ipd_admissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT,
    ward_id INT,
    bed_number VARCHAR(20),
    status ENUM('Recovering', 'Discharged') DEFAULT 'Recovering',
    doctor_review_notes TEXT,
    admitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    discharged_at TIMESTAMP NULL,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id),
    FOREIGN KEY (ward_id) REFERENCES wards(id)
);

CREATE TABLE IF NOT EXISTS daily_observations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ipd_id INT,
    observation TEXT,
    nurse_id INT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ipd_id) REFERENCES ipd_admissions(id),
    FOREIGN KEY (nurse_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT,
    consultation_fee DECIMAL(10,2) DEFAULT 0.00,
    lab_fee DECIMAL(10,2) DEFAULT 0.00,
    medicine_fee DECIMAL(10,2) DEFAULT 0.00,
    ipd_fee DECIMAL(10,2) DEFAULT 0.00,
    total_amount DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('Paid', 'Unpaid') DEFAULT 'Unpaid',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id)
);

-- Insert Initial Data
INSERT IGNORE INTO users (username, password, role, full_name) VALUES 
('admin', 'admin123', 'Admin', 'Hospital Administrator'),
('reception', 'reception123', 'Receptionist', 'Sara Connor'),
('nurse', 'nurse123', 'Nurse', 'Mary Jane'),
('doctor', 'doctor123', 'Doctor', 'Dr. Smith'),
('lab', 'lab123', 'LabTechnician', 'John Doe'),
('pharmacy', 'pharmacy123', 'Pharmacist', 'Jane Doe');

INSERT IGNORE INTO wards (name, total_beds, available_beds) VALUES 
('General Ward', 20, 20),
('ICU', 5, 5),
('Pediatric Ward', 10, 10);
