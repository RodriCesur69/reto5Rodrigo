const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const rutaBd = path.join(__dirname, 'aparcaya.db');
const bd = new sqlite3.Database(rutaBd);

bd.serialize(() => {
    bd.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario TEXT UNIQUE,
        password TEXT
    )`);
    
    bd.run(`CREATE TABLE IF NOT EXISTS aparcamientos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER,
        latitud REAL,
        longitud REAL,
        fecha INTEGER,
        FOREIGN KEY(usuario_id) REFERENCES usuarios(id)
    )`);

    bd.run(`INSERT OR IGNORE INTO usuarios (usuario, password) VALUES ('rodri', '1234')`);
});

module.exports = bd;