const express = require('express');
const router = express.Router();
const bd = require('../data/database');

router.get('/', (req, res) => {
    res.render('index', { usuario: req.session.usuario });
});

router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

router.post('/login', (req, res) => {
    const { usuario, password } = req.body;
    bd.get(`SELECT * FROM usuarios WHERE usuario = ? AND password = ?`, [usuario, password], (err, fila) => {
        if (fila) {
            req.session.usuario = fila;
            res.redirect('/');
        } else {
            res.render('login', { error: 'Datos incorrectos' });
        }
    });
});

router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

router.post('/api/aparcar', (req, res) => {
    if (!req.session.usuario) {
        return res.json({ exito: true });
    }
    const { latitud, longitud, fecha } = req.body;
    bd.run(`INSERT INTO aparcamientos (usuario_id, latitud, longitud, fecha) VALUES (?, ?, ?, ?)`, 
        [req.session.usuario.id, latitud, longitud, fecha], 
        () => {
            res.json({ exito: true });
        }
    );
});

router.get('/historial', (req, res) => {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    bd.all(`SELECT * FROM aparcamientos WHERE usuario_id = ? ORDER BY fecha DESC`, [req.session.usuario.id], (err, filas) => {
        res.render('historial', { aparcamientos: filas, usuario: req.session.usuario });
    });
});

module.exports = router;