const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getStorage = (key, defaultVal) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultVal;
};

const setStorage = (key, val) => {
    localStorage.setItem(key, JSON.stringify(val));
};

let patientsIdCounter = getStorage('patientsIdCounter', 100);

export const api = {
    get: async (url) => {
        await delay(300);
        let patients = getStorage('hms_patients', []);

        if (url.includes('/api/patients')) {
            return { data: patients };
        }
        if (url.includes('/api/pharmacy/pending')) {
            return { data: patients.filter(p => p.pharmacy_status === 'Pending') };
        }
        if (url.includes('/api/lab/pending')) {
            return { data: patients.filter(p => p.lab_status === 'Pending') };
        }
        if (url.includes('/api/ipd/wards')) {
            return {
                data: [
                    { id: 1, name: 'General Ward A', current_occupancy: 4, capacity: 10 },
                    { id: 2, name: 'ICU', current_occupancy: 2, capacity: 5 },
                    { id: 3, name: 'Maternity', current_occupancy: 3, capacity: 8 }
                ]
            };
        }
        if (url.includes('/api/ipd/pending-admissions')) {
            return { data: patients.filter(p => p.ipd_status === 'Pending') };
        }
        if (url.includes('/api/ipd/active-admissions')) {
            return { data: patients.filter(p => p.status === 'IPD') };
        }
        if (url.includes('/api/ipd/observations')) {
            const urlObj = new URL(url);
            const ipd_id = urlObj.searchParams.get('ipd_id');
            const observations = getStorage('hms_observations', []);
            return { data: observations.filter(o => o.ipd_id == ipd_id) };
        }
        if (url.includes('/api/doctor/lab-results')) {
            const urlObj = new URL(url);
            const apptId = urlObj.searchParams.get('appointment_id');
            const results = getStorage('hms_lab_results', []);
            return { data: results.filter(r => r.appointment_id == apptId) };
        }

        return { data: [] };
    },

    post: async (url, data) => {
        await delay(300);
        let patients = getStorage('hms_patients', []);

        if (url.includes('/api/patients/register')) {
            const newPatient = {
                id: patientsIdCounter++,
                patient_name: data.name,
                age: data.age,
                gender: data.gender,
                contact: data.contact,
                address: data.address,
                status: 'Registered',
                registered_at: new Date().toISOString()
            };
            setStorage('patientsIdCounter', patientsIdCounter);
            patients.push(newPatient);
            setStorage('hms_patients', patients);
            return { data: newPatient };
        }

        if (url.includes('/api/patients/book')) {
            const index = patients.findIndex(p => p.id === data.patient_id);
            if (index > -1) {
                patients[index].status = 'Scheduled';
                patients[index].appointment_date = new Date().toISOString();
                setStorage('hms_patients', patients);
            }
            return { data: { success: true } };
        }

        if (url.includes('/api/nurse/vitals')) {
            const index = patients.findIndex(p => p.id === data.appointment_id);
            if (index > -1) {
                patients[index].vitals = data;
                patients[index].status = 'VitalsTaken';
                setStorage('hms_patients', patients);
            }
            return { data: { success: true } };
        }

        if (url.includes('/api/doctor/consultation')) {
            const index = patients.findIndex(p => p.id === data.appointment_id);
            if (index > -1) {
                patients[index].consultation = data;
                
                if (data.ipd_recommendation) {
                    patients[index].ipd_status = 'Pending';
                    patients[index].status = 'Consulted';
                } else if (data.lab_tests && data.lab_tests.length > 0) {
                    patients[index].lab_status = 'Pending';
                    patients[index].lab_tests = data.lab_tests;
                    patients[index].status = 'Consulted';
                } else {
                    patients[index].status = 'Consulted';
                }
                
                if (data.prescriptions && data.prescriptions.length > 0) {
                    patients[index].pharmacy_status = 'Pending';
                    patients[index].prescriptions = data.prescriptions;
                }

                setStorage('hms_patients', patients);
            }
            return { data: { success: true } };
        }

        if (url.includes('/api/lab/update')) {
            const index = patients.findIndex(p => p.id === data.appointment_id);
            if (index > -1) {
                patients[index].lab_status = 'Completed';
                patients[index].status = 'LabCompleted'; // send back to doctor
                setStorage('hms_patients', patients);

                const results = getStorage('hms_lab_results', []);
                data.results.forEach(res => {
                    results.push({
                        id: Date.now() + Math.random(),
                        appointment_id: data.appointment_id,
                        test_name: res.test_name,
                        result: res.result
                    });
                });
                setStorage('hms_lab_results', results);
            }
            return { data: { success: true } };
        }

        if (url.includes('/api/pharmacy/generate-bill')) {
            const index = patients.findIndex(p => p.id === data.appointment_id);
            if (index > -1) {
                patients[index].pharmacy_status = 'Billed';
                setStorage('hms_patients', patients);
            }
            return { data: { id: Date.now() } };
        }

        if (url.includes('/api/pharmacy/pay')) {
            // just mock success
            let patientsCheck = getStorage('hms_patients', []);
            // find by something or just assume success
            return { data: { success: true } };
        }

        if (url.includes('/api/ipd/admit')) {
            const index = patients.findIndex(p => p.id === data.patient_id);
            if (index > -1) {
                patients[index].status = 'IPD';
                patients[index].ipd_status = 'Admitted';
                patients[index].ward_id = data.ward_id;
                patients[index].bed_number = data.bed_number;
                setStorage('hms_patients', patients);
            }
            return { data: { success: true } };
        }

        if (url.includes('/api/ipd/observation')) {
            const obs = getStorage('hms_observations', []);
            obs.push({
                id: Date.now(),
                ipd_id: data.ipd_id,
                vitals: data.vitals,
                notes: data.notes,
                created_at: new Date().toISOString()
            });
            setStorage('hms_observations', obs);
            return { data: { success: true } };
        }

        if (url.includes('/api/ipd/flag-doctor')) {
            return { data: { success: true } };
        }

        if (url.includes('/api/ipd/request-discharge')) {
            const index = patients.findIndex(p => p.id === data.ipd_id);
            if (index > -1) {
                patients[index].status = 'Discharged';
                patients[index].ipd_status = 'Discharged';
                setStorage('hms_patients', patients);
            }
            return { data: { success: true } };
        }

        return { data: { success: true } };
    }
};

export default api;
