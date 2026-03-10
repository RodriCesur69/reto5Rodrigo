document.addEventListener('DOMContentLoaded', () => {
    const mapa = L.map('mapa').setView([40.4168, -3.7038], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapa);

    let marcadorPersona = null;
    let marcadorVehiculo = null;
    
    let datosGuardados = localStorage.getItem('mi_coche');
    let ubicacionCoche = datosGuardados ? JSON.parse(datosGuardados) : null;
    
    let miPosicionActual = null;

    const botonAparcar = document.getElementById('btnAparcar');
    const botonRecoger = document.getElementById('btnRecoger');
    const cajaInfo = document.getElementById('panelInfo');
    const textoMetros = document.getElementById('textoDistancia');
    const textoMinutos = document.getElementById('textoTiempo');

    const calcularMetros = (lat1, lon1, lat2, lon2) => {
        const radioTierra = 6371000; 
        const pi = Math.PI;
        
        const lat1Rad = lat1 * (pi / 180);
        const lat2Rad = lat2 * (pi / 180);
        const difLat = (lat2 - lat1) * (pi / 180);
        const difLon = (lon2 - lon1) * (pi / 180);

        const operacion = Math.sin(difLat / 2) * Math.sin(difLat / 2) +
                          Math.cos(lat1Rad) * Math.cos(lat2Rad) *
                          Math.sin(difLon / 2) * Math.sin(difLon / 2);
        
        const distanciaFinal = 2 * Math.atan2(Math.sqrt(operacion), Math.sqrt(1 - operacion));
        return radioTierra * distanciaFinal;
    };

    const cambiarPantalla = () => {
        if (ubicacionCoche) {
            botonAparcar.style.display = 'none';
            botonRecoger.style.display = 'inline-block';
            cajaInfo.style.display = 'flex';

            if (!marcadorVehiculo) {
                marcadorVehiculo = L.marker([ubicacionCoche.latitud, ubicacionCoche.longitud]).addTo(mapa);
            }
        } else {
            botonAparcar.style.display = 'inline-block';
            botonRecoger.style.display = 'none';
            cajaInfo.style.display = 'none';

            if (marcadorVehiculo) {
                mapa.removeLayer(marcadorVehiculo);
                marcadorVehiculo = null;
            }
        }
    };

    const calcularReloj = () => {
        if (ubicacionCoche) {
            const tiempoActual = new Date().getTime();
            const resta = tiempoActual - ubicacionCoche.fecha;
            const minutosPasados = Math.floor(resta / 60000);
            textoMinutos.textContent = minutosPasados + ' min';
        }
    };

    const moverPersona = (latitud, longitud) => {
        miPosicionActual = { latitud: latitud, longitud: longitud };

        if (!marcadorPersona) {
            marcadorPersona = L.circleMarker([latitud, longitud], { color: 'red', radius: 10 }).addTo(mapa);
            mapa.setView([latitud, longitud], 16);
        } else {
            marcadorPersona.setLatLng([latitud, longitud]);
        }

        if (ubicacionCoche) {
            const metros = calcularMetros(latitud, longitud, ubicacionCoche.latitud, ubicacionCoche.longitud);
            if (metros > 1000) {
                textoMetros.textContent = (metros / 1000).toFixed(1) + ' km';
            } else {
                textoMetros.textContent = Math.round(metros) + ' m';
            }
        }
    };

    setInterval(calcularReloj, 60000);

    if (navigator.geolocation) {
        navigator.geolocation.watchPosition((datos) => {
            if (!miPosicionActual || !miPosicionActual.falsa) {
                moverPersona(datos.coords.latitude, datos.coords.longitude);
            }
        });
    }

    mapa.on('click', (evento) => {
        miPosicionActual = { latitud: evento.latlng.lat, longitud: evento.latlng.lng, falsa: true };
        moverPersona(evento.latlng.lat, evento.latlng.lng);
    });

    botonAparcar.addEventListener('click', async () => {
        if (!miPosicionActual) return;

        ubicacionCoche = {
            latitud: miPosicionActual.latitud,
            longitud: miPosicionActual.longitud,
            fecha: new Date().getTime()
        };
        
        localStorage.setItem('mi_coche', JSON.stringify(ubicacionCoche));
        
        try {
            await fetch('/api/aparcar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ubicacionCoche)
            });
        } catch (error) {
            console.log('Fallo al guardar en base de datos');
        }

        cambiarPantalla();
        calcularReloj();
        mapa.setView([ubicacionCoche.latitud, ubicacionCoche.longitud], 16);
    });

    botonRecoger.addEventListener('click', () => {
        localStorage.removeItem('mi_coche');
        ubicacionCoche = null;
        cambiarPantalla();
    });

    cambiarPantalla();
    calcularReloj();
});