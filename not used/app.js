const express = require('express'); //jgn lupa npm install express
var http = require('http');
const path = require('path');
const socketIO = require('socket.io');

var SerialPort = require("serialport") // npm install serialport

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

const parsers = SerialPort.parsers
const parser = new parsers.Readline({
    delimiter: '\r\n'
});

//replace port yg '' jadi path ke arduino (contoh /dev/apa/apa)
var port = new SerialPort('port',{ 
    baudRate: 9600,
    dataBits: 8,
    parity: 'none',
    stopBits: 1,
    flowControl: false
});


port.pipe(parser);

// ambil files dr public folder
app.use(express.static(path.join(__dirname, 'public')));

// join html sm public
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test.html'));
});

io.on('connection', function(socket) {
    
    console.log('node is listening to port'); //debug lagi

});

parser.on('data', function(data) {
  console.log(`received: ${data}`); //debug aja sih
  const [key, value] = data.split(':'); //pisahin key sm value dr arduino
  if (key && value) {
    io.emit(key.trim(), value.trim());
  }
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000'); //debug
});

//run di terminal : node app.js