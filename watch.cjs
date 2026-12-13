const net = require('node:net');
const {spawn} = require('node:child_process');
const path = require('node:path');
const port = Number(process.env.EDGE_PORT || 8791);

// One supervisor per dashboard port. A manual launch can already own the port.
const lock = net.createServer(socket => socket.destroy());
lock.on('error', err => process.exit(err.code === 'EADDRINUSE' ? 0 : 1));
lock.listen('\\\\.\\pipe\\ComfyEdgeMonitor-' + port, check);

function check() {
  const socket = net.connect(port, '127.0.0.1');
  socket.setTimeout(3000, () => socket.destroy());
  socket.once('connect', () => socket.destroy());
  let missing = false;
  socket.once('error', err => { missing = err.code === 'ECONNREFUSED'; });
  socket.once('close', () => {
    if (!missing) return setTimeout(check, 5000);
    const child = spawn(process.execPath, [path.join(__dirname, 'server.cjs')], {
      cwd: __dirname, windowsHide: true, stdio: 'ignore'
    });
    child.on('error', () => {});
    child.once('close', () => setTimeout(check, 5000));
  });
}
