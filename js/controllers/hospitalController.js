/**
 * CogMedi Hospital Management System - Hospital Controller
 * Coordinates clinical business logic, data mutations, and model synchronization.
 */

(function (window) {
  'use strict';

  const hospitalController = {};

  // --- Patients Logic ---

  hospitalController.registerPatient = function (name, age, gender, phone, address) {
    const patients = window.hospitalModel.getPatients();

    // Generate next ID like P000248
    const lastId = patients.length > 0
      ? patients[patients.length - 1].id
      : 'P000200';
    const nextNum = parseInt(lastId.replace('P', ''), 10) + 1;
    const newId = 'P' + nextNum.toString().padStart(6, '0');

    const newPatient = {
      id: newId,
      name: name,
      age: parseInt(age, 10),
      gender: gender,
      phone: phone,
      address: address,
      status: 'REGISTERED',
      registeredDate: new Date().toISOString()
    };

    patients.push(newPatient);
    window.hospitalModel.savePatients(patients);
    return newPatient;
  };

  hospitalController.updatePatient = function (id, updatedData) {
    let patients = window.hospitalModel.getPatients();
    patients = patients.map(p => {
      if (p.id === id) {
        return Object.assign({}, p, updatedData);
      }
      return p;
    });
    window.hospitalModel.savePatients(patients);
  };

  hospitalController.deletePatient = function (id) {
    let patients = window.hospitalModel.getPatients();
    patients = patients.filter(p => p.id !== id);
    window.hospitalModel.savePatients(patients);
  };

  hospitalController.admitPatient = function (id) {
    this.updatePatient(id, { status: 'ADMITTED' });
  };

  hospitalController.dischargePatient = function (id) {
    this.updatePatient(id, { status: 'DISCHARGED' });
  };

  // --- EHR Records Logic ---

  hospitalController.createEhrRecord = function (patientId, diagnosis, doctorNotes) {
    const records = window.hospitalModel.getEhrRecords();
    const nextId = 'EHR' + (records.length + 1).toString().padStart(4, '0');

    const newRecord = {
      id: nextId,
      patientId: patientId,
      diagnosis: diagnosis,
      doctorNotes: doctorNotes,
      visitDate: new Date().toISOString()
    };

    records.unshift(newRecord); // Prepend for latest first
    window.hospitalModel.saveEhrRecords(records);
    return newRecord;
  };

  // --- Lab Orders Logic ---

  hospitalController.createLabOrder = function (patientId, testName) {
    const orders = window.hospitalModel.getLabOrders();
    const nextId = 'LAB' + (orders.length + 1).toString().padStart(4, '0');

    const newOrder = {
      id: nextId,
      patientId: patientId,
      testName: testName,
      status: 'ORDERED',
      result: 'Awaiting sample collection and processing.',
      orderedDate: new Date().toISOString()
    };

    orders.unshift(newOrder);
    window.hospitalModel.saveLabOrders(orders);
    return newOrder;
  };

  hospitalController.updateLabStatus = function (orderId, status, result) {
    let orders = window.hospitalModel.getLabOrders();
    orders = orders.map(order => {
      if (order.id === orderId) {
        const updated = Object.assign({}, order, { status: status });
        if (result !== undefined) {
          updated.result = result;
        }
        return updated;
      }
      return order;
    });
    window.hospitalModel.saveLabOrders(orders);
  };

  // --- Treatment Plans Logic ---

  hospitalController.createTreatmentPlan = function (patientId, description, medication, duration, instructions) {
    const plans = window.hospitalModel.getTreatmentPlans();
    const nextId = 'TX' + (plans.length + 1).toString().padStart(4, '0');

    const newPlan = {
      id: nextId,
      patientId: patientId,
      description: description,
      medication: medication,
      duration: duration,
      instructions: instructions,
      status: 'PRESCRIBED',
      prescribedDate: new Date().toISOString()
    };

    plans.unshift(newPlan);
    window.hospitalModel.saveTreatmentPlans(plans);
    return newPlan;
  };

  hospitalController.dispenseMedicine = function (treatmentId) {
    let plans = window.hospitalModel.getTreatmentPlans();
    plans = plans.map(plan => {
      if (plan.id === treatmentId) {
        return Object.assign({}, plan, { status: 'DISPENSED' });
      }
      return plan;
    });
    window.hospitalModel.saveTreatmentPlans(plans);
  };

  // --- Billing Logic ---

  hospitalController.generateBill = function (patientId, consultationFee, labCharges, medicineCharges, roomCharges) {
    const records = window.hospitalModel.getBillingRecords();
    const nextId = 'BIL' + (records.length + 1).toString().padStart(4, '0');
    const totalAmount = consultationFee + labCharges + medicineCharges + roomCharges;

    const newBill = {
      id: nextId,
      patientId: patientId,
      consultationFee: consultationFee,
      labCharges: labCharges,
      medicineCharges: medicineCharges,
      roomCharges: roomCharges,
      totalAmount: totalAmount,
      status: 'PENDING',
      generatedDate: new Date().toISOString()
    };

    records.unshift(newBill);
    window.hospitalModel.saveBillingRecords(records);
    return newBill;
  };

  hospitalController.processPayment = function (billId) {
    let records = window.hospitalModel.getBillingRecords();
    records = records.map(bill => {
      if (bill.id === billId) {
        return Object.assign({}, bill, { status: 'PAID' });
      }
      return bill;
    });
    window.hospitalModel.saveBillingRecords(records);
  };

  // --- Queries & Filtering Helpers ---

  hospitalController.getPatientEhrs = function (patientId) {
    return window.hospitalModel.getEhrRecords().filter(r => r.patientId === patientId);
  };

  hospitalController.getPatientLabs = function (patientId) {
    return window.hospitalModel.getLabOrders().filter(l => l.patientId === patientId);
  };

  hospitalController.getPatientTreatments = function (patientId) {
    return window.hospitalModel.getTreatmentPlans().filter(t => t.patientId === patientId);
  };

  hospitalController.getPatientBills = function (patientId) {
    return window.hospitalModel.getBillingRecords().filter(b => b.patientId === patientId);
  };

  // Bind to window global object
  window.hospitalController = hospitalController;

})(window);
