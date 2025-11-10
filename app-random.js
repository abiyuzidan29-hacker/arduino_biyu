const express = require('express');
const path = require('path');
const http = require('http');
const socketIO = require('socket.io');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// === SERIAL PORT (AMAN DARI ERROR) ===
let parser;
try {
  const port = new SerialPort({ path: 'COM10', baudRate: 115200 });
  parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

  parser.on('data', (data) => {
    try {
      const [suhu, humid, kwh, object] = data.split(',');
      if (suhu && humid && kwh && object) {
        io.emit('suhu', parseFloat(suhu).toFixed(2));
        io.emit('humid', parseFloat(humid).toFixed(2));
        io.emit('kwh', parseFloat(kwh).toFixed(3));
        io.emit('object', object.trim());
        console.log(`📡 Serial → Suhu=${suhu}, Humid=${humid}, Kwh=${kwh}, Object=${object}`);
      }
    } catch (e) {
      console.error('❌ Parsing error:', e);
    }
  });

  port.on('open', () => console.log('✅ Serial COM10 berhasil dibuka.'));
  port.on('error', (err) => console.warn('⚠️ Port error:', err.message));

} catch (err) {
  console.warn('⚠️ Gagal membuka port serial (COM10). Mode WiFi saja diaktifkan.');
}

// === MIDDLEWARE & ROUTES ===
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test.html'));
});

// === ENDPOINT UNTUK DATA DARI ESP32 (WiFi) ===
app.post('/api/data', (req, res) => {
  const { suhu, humid, kwh, object } = req.body;
  if (suhu && humid && kwh && object) {
    io.emit('suhu', parseFloat(suhu).toFixed(2));
    io.emit('humid', parseFloat(humid).toFixed(2));
    io.emit('kwh', parseFloat(kwh).toFixed(3));
    io.emit('object', object.trim());
    console.log(`🌐 WiFi → Suhu=${suhu}, Humid=${humid}, Kwh=${kwh}, Object=${object}`);
    res.status(200).json({ status: 'OK' });
  } else {
    res.status(400).json({ status: 'Error', message: 'Data tidak lengkap' });
  }
});

io.on('connection', () => console.log('🖥️ Client web terhubung.'));

// === JALANKAN SERVER ===
const PORT = 8080;
server.listen(PORT, () => {
  console.log(`🚀 Server berjalan di: http://localhost:${PORT}`);
  console.log(`🌐 Endpoint WiFi: http://175.45.191.252:${PORT}/api/data`);
});
