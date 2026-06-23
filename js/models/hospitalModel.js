/**
 * CogMedi Hospital Management System - Model Layer (Database)
 * Manages data schemas, initial seed data, and localStorage synchronization.
 */

(function (window) {
  'use strict';

  const hospitalModel = {};

  // Mock User Accounts
  const MOCK_USERS = {
    admin: { username: 'admin', name: 'Dr. Ramesh Kumar', role: 'Admin', avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=150&q=80', hint: 'admin123' },
    receptionist: { username: 'receptionist', name: 'Sarah D\'Souza', role: 'Receptionist', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80', hint: 'receptionist123' },
    doctor: { username: 'doctor', name: 'Dr. Ananya Reddy', role: 'Doctor', avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&q=80', hint: 'doctor123' },
    lab: { username: 'lab', name: 'Vikram Malhotra', role: 'LabTechnician', avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80', hint: 'lab123' },
    pharmacist: { username: 'pharmacist', name: 'Amit Patel', role: 'Pharmacist', avatar: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=150&q=80', hint: 'pharmacist123' },
    billing: { username: 'billing', name: 'Priya Sharma', role: 'BillingOfficer', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80', hint: 'billing123' },
    discharge: { username: 'discharge', name: 'John Doe', role: 'DischargeOfficer', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', hint: 'discharge123' }
  };

  // Seed Patients
  const INITIAL_PATIENTS = [
    { id: 'P000241', name: 'Aarav Mehta', age: 45, gender: 'Male', address: 'Banjara Hills, Hyderabad', phone: '9849012345', status: 'ADMITTED', registeredDate: '2026-06-15T10:30:00Z' },
    { id: 'P000242', name: 'Sunita Rao', age: 62, gender: 'Female', address: 'Gachibowli, Hyderabad', phone: '9988776655', status: 'ADMITTED', registeredDate: '2026-06-16T11:45:00Z' },
    { id: 'P000243', name: 'Mohammed Ali', age: 28, gender: 'Male', address: 'Secunderabad, Telangana', phone: '9123456789', status: 'DISCHARGED', registeredDate: '2026-06-10T09:15:00Z' },
    { id: 'P000244', name: 'Kavitha Krishnan', age: 34, gender: 'Female', address: 'Jubilee Hills, Hyderabad', phone: '9876543211', status: 'REGISTERED', registeredDate: '2026-06-20T14:20:00Z' },
    { id: 'P000245', name: 'Rajesh Verma', age: 50, gender: 'Male', address: 'Kondapur, Hyderabad', phone: '9654321987', status: 'ADMITTED', registeredDate: '2026-06-18T08:00:00Z' },
    { id: 'P000246', name: 'Saira Banu', age: 19, gender: 'Female', address: 'Charminar, Hyderabad', phone: '9502345678', status: 'DISCHARGED', registeredDate: '2026-06-12T15:30:00Z' }
  ];

  // Seed EHR Records
  const INITIAL_EHR = [
    { id: 'EHR0001', patientId: 'P000241', diagnosis: 'Hypertension and Type 2 Diabetes', doctorNotes: 'Patient admitted with blood pressure 160/100 mmHg. Started on insulin and amlodipine. Monitor blood sugar levels three times daily.', visitDate: '2026-06-15T10:45:00Z' },
    { id: 'EHR0002', patientId: 'P000242', diagnosis: 'Osteoarthritis & Post-Op Knee Pain', doctorNotes: 'Follow-up after bilateral knee replacement. Healing is on track. Prescribed physiotherapy exercises and pain management.', visitDate: '2026-06-16T12:00:00Z' },
    { id: 'EHR0003', patientId: 'P000243', diagnosis: 'Acute Appendicitis', doctorNotes: 'Successfully performed laparoscopic appendectomy. Wound healing well. Discharged with post-op care guidelines.', visitDate: '2026-06-10T10:00:00Z' }
  ];

  // Seed Lab Orders
  const INITIAL_LABS = [
    { id: 'LAB0001', patientId: 'P000241', testName: 'HbA1c & Blood Sugar Profile', status: 'COMPLETED', result: 'HbA1c: 8.4% (Elevated), Fasting Blood Sugar: 145 mg/dL', orderedDate: '2026-06-15T11:00:00Z' },
    { id: 'LAB0002', patientId: 'P000242', testName: 'X-Ray Knee (Bilateral)', status: 'COMPLETED', result: 'Joint spaces preserved. Prosthetic components in perfect alignment. No loosening.', orderedDate: '2026-06-16T12:15:00Z' },
    { id: 'LAB0003', patientId: 'P000245', testName: 'Sputum Culture & Chest X-Ray', status: 'IN_PROGRESS', result: 'Pending culture growth. Chest X-Ray shows hyperinflation and bronchial wall thickening.', orderedDate: '2026-06-18T09:00:00Z' }
  ];

  // Seed Treatment Plans
  const INITIAL_TREATMENTS = [
    { id: 'TX0001', patientId: 'P000241', description: 'Diabetes & BP Management Control', medication: 'Metformin 1000mg & Amlodipine 5mg', duration: '30 Days', instructions: 'Metformin twice daily with meals. Amlodipine once daily in the morning.', status: 'DISPENSED', prescribedDate: '2026-06-15T11:30:00Z' },
    { id: 'TX0002', patientId: 'P000242', description: 'Post-Surgery Orthopedic Rehab', medication: 'Ultracet (Tramadol/Acetaminophen) & Pantocid 40mg', duration: '7 Days', instructions: 'Ultracet every 8 hours SOS for severe pain. Pantocid once daily before food.', status: 'DISPENSED', prescribedDate: '2026-06-16T12:30:00Z' }
  ];

  // Seed Billing Records
  const INITIAL_BILLING = [
    { id: 'BIL0001', patientId: 'P000241', consultationFee: 500, labCharges: 1200, medicineCharges: 680, roomCharges: 3000, totalAmount: 5380, status: 'PENDING', generatedDate: '2026-06-15T12:00:00Z' },
    { id: 'BIL0002', patientId: 'P000242', consultationFee: 750, labCharges: 1800, medicineCharges: 420, roomCharges: 6000, totalAmount: 8970, status: 'PAID', generatedDate: '2026-06-16T13:00:00Z' },
    { id: 'BIL0003', patientId: 'P000243', consultationFee: 1000, labCharges: 2500, medicineCharges: 1450, roomCharges: 12000, totalAmount: 16950, status: 'PAID', generatedDate: '2026-06-11T11:00:00Z' }
  ];

  // Analytic Charts Seed Data
  hospitalModel.REVENUE_TREND = [
    { name: 'Jan', revenue: 450000, admissions: 120 },
    { name: 'Feb', revenue: 520000, admissions: 140 },
    { name: 'Mar', revenue: 610000, admissions: 165 },
    { name: 'Apr', revenue: 580000, admissions: 150 },
    { name: 'May', revenue: 690000, admissions: 180 },
    { name: 'Jun', revenue: 780000, admissions: 210 }
  ];

  hospitalModel.DEPARTMENT_ANALYTICS = [
    { name: 'Cardiology', value: 35, color: '#3B82F6' },
    { name: 'Neurology', value: 20, color: '#10B981' },
    { name: 'Orthopedics', value: 25, color: '#F59E0B' },
    { name: 'Pediatrics', value: 15, color: '#EF4444' },
    { name: 'Radiology', value: 18, color: '#8B5CF6' },
    { name: 'Emergency', value: 30, color: '#EC4899' }
  ];

  // Helper to initialize localStorage databases
  function initDb(key, defaultData) {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(defaultData));
    }
  }

  // Initialize Databases
  hospitalModel.init = function () {
    initDb('cogmedi_patients', INITIAL_PATIENTS);
    initDb('cogmedi_ehr', INITIAL_EHR);
    initDb('cogmedi_labs', INITIAL_LABS);
    initDb('cogmedi_treatments', INITIAL_TREATMENTS);
    initDb('cogmedi_billing', INITIAL_BILLING);
  };

  // Reset database helper
  hospitalModel.reset = function () {
    localStorage.removeItem('cogmedi_patients');
    localStorage.removeItem('cogmedi_ehr');
    localStorage.removeItem('cogmedi_labs');
    localStorage.removeItem('cogmedi_treatments');
    localStorage.removeItem('cogmedi_billing');
    localStorage.removeItem('cogmedi_user');
    this.init();
  };

  // --- GETTERS & SETTERS (Model Operations) ---

  hospitalModel.getUsers = function () {
    return MOCK_USERS;
  };

  hospitalModel.getCurrentUser = function () {
    const saved = localStorage.getItem('cogmedi_user');
    return saved ? JSON.parse(saved) : null;
  };

  hospitalModel.setCurrentUser = function (user) {
    if (user) {
      localStorage.setItem('cogmedi_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cogmedi_user');
    }
  };

  hospitalModel.getPatients = function () {
    return JSON.parse(localStorage.getItem('cogmedi_patients') || '[]');
  };

  hospitalModel.savePatients = function (patients) {
    localStorage.setItem('cogmedi_patients', JSON.stringify(patients));
  };

  hospitalModel.getEhrRecords = function () {
    return JSON.parse(localStorage.getItem('cogmedi_ehr') || '[]');
  };

  hospitalModel.saveEhrRecords = function (records) {
    localStorage.setItem('cogmedi_ehr', JSON.stringify(records));
  };

  hospitalModel.getLabOrders = function () {
    return JSON.parse(localStorage.getItem('cogmedi_labs') || '[]');
  };

  hospitalModel.saveLabOrders = function (orders) {
    localStorage.setItem('cogmedi_labs', JSON.stringify(orders));
  };

  hospitalModel.getTreatmentPlans = function () {
    return JSON.parse(localStorage.getItem('cogmedi_treatments') || '[]');
  };

  hospitalModel.saveTreatmentPlans = function (plans) {
    localStorage.setItem('cogmedi_treatments', JSON.stringify(plans));
  };

  hospitalModel.getBillingRecords = function () {
    return JSON.parse(localStorage.getItem('cogmedi_billing') || '[]');
  };

  hospitalModel.saveBillingRecords = function (records) {
    localStorage.setItem('cogmedi_billing', JSON.stringify(records));
  };

  // Run database seed immediately
  hospitalModel.init();

  // Bind to window global object
  window.hospitalModel = hospitalModel;

})(window);
