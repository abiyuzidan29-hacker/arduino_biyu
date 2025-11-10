// (FILE: script.js.pdf)

// Kode javascript
// console.log('script.js loaded'):
const socket = io(); // 
console.log('Socket connected'); // 

// --- PERBAIKAN SYNTAX DAN LOGIKA ---

// Suhu // 
socket.on('suhu', (data) => {
    // Memperbaiki syntax \$ dan menambahkan satuan. 
    // Data (string) yang diterima langsung ditampilkan
    document.getElementById('suhu').textContent = `${data} °C`;
    // Baris dan dihilangkan/digabungkan
});

// Kelembapan (Humid) // 
socket.on('humid', (data) => {
    // Memperbaiki syntax \$ dan menambahkan satuan.
    document.getElementById('humid').textContent = `${data} rH`; 
    // dan digabungkan
});

// KWh // 
socket.on('kwh', (data) => {
    // Memperbaiki syntax \$ dan menambahkan satuan.
    document.getElementById('kwh').textContent = `${data} kWh`; // 
});

// Object // , 
socket.on('object', (data) => { 
    document.getElementById('object').textContent = data; // 
});