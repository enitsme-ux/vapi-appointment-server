// Simple test server for Vapi function calling
// This provides the getCurrentDateTime endpoint

const express = require('express');
const app = express();

// Enable CORS for Vapi to access your endpoints
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// Endpoint 1: Get current date and time
app.post('/api/getCurrentDateTime', (req, res) => {
  const now = new Date();
  
  // Format date as YYYY-MM-DD
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const currentDate = `${year}-${month}-${day}`;
  
  // Format time as HH:MM
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const currentTime = `${hours}:${minutes}`;
  
  // Get day of week
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = daysOfWeek[now.getDay()];
  
  // Calculate earliest available date (7 days from now)
  const earliestDate = new Date(now);
  earliestDate.setDate(earliestDate.getDate() + 7);
  const earliestYear = earliestDate.getFullYear();
  const earliestMonth = String(earliestDate.getMonth() + 1).padStart(2, '0');
  const earliestDay = String(earliestDate.getDate()).padStart(2, '0');
  const earliestAvailable = `${earliestYear}-${earliestMonth}-${earliestDay}`;
  
  console.log(`[${new Date().toISOString()}] getCurrentDateTime called`);
  console.log(`Current date: ${currentDate}, Day: ${dayOfWeek}`);
  console.log(`Earliest available appointment: ${earliestAvailable}`);
  
  res.json({
    currentDate: currentDate,
    currentTime: currentTime,
    dayOfWeek: dayOfWeek,
    timestamp: now.toISOString(),
    earliestAvailableDate: earliestAvailable,
    message: `Today is ${dayOfWeek}, ${currentDate}. Earliest available appointment is ${earliestAvailable}.`
  });
});

// Endpoint 2: Check availability (mock for now)
app.post('/api/checkAvailability', (req, res) => {
  const { doctorName, appointmentType, preferredDate, timeRange } = req.body;
  
  console.log(`[${new Date().toISOString()}] checkAvailability called`);
  console.log(`Doctor: ${doctorName}, Type: ${appointmentType}, Date: ${preferredDate}, Time: ${timeRange}`);
  
  // Mock response with some available slots
  // In production, you'd query your actual calendar/database here
  const mockSlots = [
    {
      date: preferredDate,
      time: "09:00",
      duration: 60,
      slotId: `slot_${Date.now()}_1`
    },
    {
      date: preferredDate,
      time: "14:00",
      duration: 60,
      slotId: `slot_${Date.now()}_2`
    }
  ];
  
  res.json({
    available: true,
    doctorName: doctorName,
    appointmentType: appointmentType,
    slots: mockSlots,
    message: `Found ${mockSlots.length} available slots for ${doctorName} on ${preferredDate}`
  });
});

// Endpoint 3: Book appointment (mock for now)
app.post('/api/bookAppointment', (req, res) => {
  const appointmentData = req.body;
  
  console.log(`[${new Date().toISOString()}] bookAppointment called`);
  console.log('Appointment details:', JSON.stringify(appointmentData, null, 2));
  
  // Mock booking confirmation
  const confirmationNumber = `BCOS-${Date.now().toString().slice(-6)}`;
  const appointmentId = `appt_${Date.now()}`;
  
  res.json({
    success: true,
    appointmentId: appointmentId,
    confirmationNumber: confirmationNumber,
    message: `Appointment successfully booked with confirmation number ${confirmationNumber}`,
    details: {
      patient: appointmentData.patientName,
      doctor: appointmentData.doctorName,
      date: appointmentData.appointmentDate,
      time: appointmentData.appointmentTime,
      type: appointmentData.appointmentType
    }
  });
});

// Endpoint 4: Get existing appointment (mock for now)
app.post('/api/getExistingAppointment', (req, res) => {
  const { patientName, patientDOB } = req.body;
  
  console.log(`[${new Date().toISOString()}] getExistingAppointment called`);
  console.log(`Patient: ${patientName}, DOB: ${patientDOB}`);
  
  // Mock existing appointment
  res.json({
    appointments: [
      {
        appointmentId: "appt_12345",
        doctorName: "Dr. Josh Steere",
        appointmentType: "Follow-up Visit",
        appointmentDate: "2025-01-20",
        appointmentTime: "10:00",
        confirmationNumber: "BCOS-54321"
      }
    ],
    message: `Found 1 appointment for ${patientName}`
  });
});

// Endpoint 5: Cancel appointment (mock for now)
app.post('/api/cancelAppointment', (req, res) => {
  const { appointmentId, reason } = req.body;
  
  console.log(`[${new Date().toISOString()}] cancelAppointment called`);
  console.log(`Appointment ID: ${appointmentId}, Reason: ${reason}`);
  
  res.json({
    success: true,
    message: `Appointment ${appointmentId} cancelled successfully`,
    reason: reason
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Vapi appointment scheduling server is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`====================================`);
  console.log(`Server running on port ${PORT}`);
  console.log(`Test it at: http://localhost:${PORT}/health`);
  console.log(`====================================`);
});
