// v90.58 - preguntas guardadas y refresco inmediato
importScripts('./maquinas-u3-cache-manifest.js');
const BUILD_TIMESTAMP = '20261019-gm-saved-questions';
const CACHE_NAME = `universae-v90.58-${BUILD_TIMESTAMP}`;
const OFFLINE_CACHE = `universae-offline-v70.0`;
const PDF_CACHE = 'universae-pdfs-v1';

// ARCHIVOS CRÍTICOS - DEBEN estar en caché siempre
const CRITICAL_ASSETS = [
  './',
  './index.html',
  './motor.js',
  './pdf-local-store.js',
  './gm-estudio-personal.js',
  './gm-estudio-personal.css',
  './test-visual-maquinas.js',
  './data-maquinas-u3-catalogo.js',
  './maquinas-u3-cache-manifest.js',
  './simbolos-maquinas-u3.css',
  './repaso-espaciado.js',
  './plan-diario.js',
  './plan-diario.css',
  './taller-gm.js',
  './taller-gm.css',
  './tutor.js',
  './tutor.css',
  './vendor/pdfjs/pdf.mjs',
  './vendor/pdfjs/pdf.worker.mjs',
  './img/icon-180.png',
  './data-config.js',
  './simbolo-master.js',
];

// ARCHIVOS DE DATOS - Importante cachearlos
const DATA_ASSETS = [
  './data-temas.js',
  './data-especial.js',
  './data-fv-u1.js',
  './data-fv-u2.js',
  './data-fv-u3.js',
  './data-fv-u4.js',
  './data-fv-u5.js',
  './data-fv-u6.js',
  './data-fv-u7.js',
  './data-fv-u8.js',
  './data-empleabilidad-u1.js',
  './data-empleabilidad-u2.js',
  './data-empleabilidad-u3.js',
  './data-empleabilidad-u4.js',
  './data-empleabilidad-u5.js',
  './data-empleabilidad-u6.js',
  './data-examen-semestral-instalaciones-electricas-interiores.js',
  './data-examen-semestral-fotovoltaica.js',
  './data-examen-semestral-empleabilidad.js',
  './data-examen-semestral-ingles-profesional.js',
  './data-ingles-professional-u1.js',
  './data-ingles-professional-u2.js',
  './data-ingles-professional-u3.js',
  './data-ingles-professional-u4.js',
  './data-ingles-professional-u5.js',
  './data-ingles-professional-u6.js',
  // TRIMESTRE 3
  './data-t3-domot-ica.js',
  './data-t3-domotica.js',
  './data-t3-distribución.js',
  './data-t3-distribucion-oficial.js',
  './data-t3-infraestructura-telecom.js',
  './data-t3-telecomunicaciones-oficial.js',
  './data-t3-maquinas-electricas.js',
  './data-t3-maquinas-electricas-oficial.js',
  './data-t3-pdfs.js',
  './data-t3-prevencion-riesgos-laborales.js',
  './data-t3-centros-transformacion.js',
  // TEMAS ESTUDIO
  './data-tema1-estudio.js',
  './data-tema2-estudio.js',
  './data-tema3-estudio.js',
  './data-tema4-estudio.js',
  './data-tema5-estudio.js',
  './data-tema6-estudio.js',
  './data-tema7-estudio.js',
  './data-tema-economia-u1.js',
  './data-tema1-prevencion.js',
  './data-t3-domotica-estudio.js',
];

const ASSETS_TO_CACHE = [
  ...CRITICAL_ASSETS,
  ...DATA_ASSETS,
  './fotometria.js',
  './caida-tension.js',
  './manifest.json',
  './img/universae-shield-logo.png',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/t3-domotica-u1-topologia-bus-linea.png',
  './img/t3-domotica-u1-topologia-estrella.png',
  './img/t3-domotica-u1-topologia-arbol.png',
  './img/t3-domotica-u1-topologia-malla.png',
  './img/t3-domotica-u1-topologia-anillo.png',
  './img/t3-domotica-u4-pulsador-control.png',
  './img/t3-domotica-u3-simbolo-oficial.png',
  './img/t3-domotica-u4-pulsador-control-completo.png',
  './img/t3-domotica-u5-contador-adelante-atras.png',
  './img/t3-domotica-u5-funcion-and.png',
  './img/t3-domotica-u5-interruptor-escalera.png',
  './img/transformador.png',
  './img/conmutador.png',
  './img/telerruptor.png',
  './img/pelacables.png',
  './img/t4_medicion_cuadro.jpg',
  './img/t4_pinza.jpg',
  './img/t4_multimetro.jpg',
  './img/t4_buscapolos.jpg',
  './img/t4_vatimetro.jpg',
  './img/t4_esquema_medida.jpg',
  './img/t4_shunt.jpg',
  './img/t4_luxometro.jpg',
  './img/t4_megohmetro.jpg',
  './img/t4_efecto_joule.jpg',
  './img/amplificador.jpeg',
  './img/regulador.jpg',
  './img/plc.webp',
  './img/termopar.jpg',
  './img/fotocelula.jpg',
  './img/sensor.jpeg',
  './img/memoria.png',
  './img/fusible.jpeg',
  './img/rele_termico.jpeg',
  './img/pararrayos.jpeg',
  './img/limitador.jpeg',
  './img/t3_simb_contador.jpg',
  './img/t3_simb_interruptor.jpg',
  './img/t3_simb_enchufe.jpg',
  './assets/simbolos-maquinas-u3/conductor-proteccion.png',
  './assets/simbolos-maquinas-u3/linea-trifasica.png',
  './assets/simbolos-maquinas-u3/fusible.png',
  './assets/simbolos-maquinas-u3/diferencial.png',
  './assets/simbolos-maquinas-u3/contacto-na.png',
  './assets/simbolos-maquinas-u3/contacto-nc.png',
  './assets/simbolos-maquinas-u3/contacto-conmutado.png',
  './assets/simbolos-maquinas-u3/contacto-temporizado-apertura.png',
  './assets/simbolos-maquinas-u3/bobina-general.png',
  './assets/simbolos-maquinas-u3/bobina-temporizada.png',
  './assets/simbolos-maquinas-u3/transformador-tension.png',
  './assets/simbolos-maquinas-u3/motor-cc.png',
  './assets/simbolos-maquinas-u3/motor-trifasico.png',
  './assets/simbolos-maquinas-u3/motor-rotor-bobinado.png',
  './assets/simbolos-maquinas-u3/sirena.png',
  './assets/maquinas-u3-oficial/pregunta-1.png',
  './assets/maquinas-u3-oficial/pregunta-4.png',
  './assets/maquinas-u3-oficial/pregunta-5.png',
  './assets/maquinas-u3-oficial/pregunta-6.png',
  './assets/maquinas-u3-oficial/pregunta-7.png',
  './assets/maquinas-u3-oficial/pregunta-9.png',
  ...self.MAQUINAS_U3_CACHE_ASSETS,
  './assets/simbolos-maquinas-u4/transformador-tension.png',
  './assets/simbolos-maquinas-u4/transformador-separado.png',
  './assets/simbolos-maquinas-u4/transformador-trifasico.png',
  './assets/simbolos-maquinas-u4/transformador-estrella-triangulo.png',
  './assets/simbolos-maquinas-u4/autotransformador.png',
  './assets/simbolos-maquinas-u4/partes-transformador.png',
  './assets/simbolos-maquinas-u4/nucleo-acorazado.png',
  './assets/simbolos-maquinas-u4/chapas-acorazado.png',
  './assets/simbolos-maquinas-u4/transformador-aceite.png',
  './assets/simbolos-maquinas-u4/autotransformador-foto.png',
  './assets/simbolos-maquinas-u4/abaco-seccion.png',
  './assets/simbolos-maquinas-u4/abaco-espiras.png',
  './assets/simbolos-maquinas-u4/abaco-hilo-secundario.png',
  './assets/simbolos-maquinas-u4/abaco-hilo-primario.png',
  './assets/maquinas-u5-oficial/pregunta-8.png',
  './assets/maquinas-u5-oficial/pregunta-10.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const assets = [...new Set(ASSETS_TO_CACHE)];
    for (let index = 0; index < assets.length; index += 12) {
      await Promise.all(assets.slice(index, index + 12).map(async url => {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error(`No se pudo guardar ${url}: ${response.status}`);
        await cache.put(url, response);
      }));
    }
    await self.skipWaiting();
  })());
});

// ACTIVACIÓN v90.2: Limpieza y notificación
self.addEventListener('activate', (e) => {
  console.log('✨ ACTIVANDO Universae v90.2...');

  e.waitUntil(
    caches.keys()
      .then(keyList => {
        console.log('📋 Cachés encontrados:', keyList);
        return Promise.all(
          keyList.map(key => {
            if (key !== CACHE_NAME && key !== OFFLINE_CACHE && key !== PDF_CACHE) {
              console.log('🗑️ Eliminando caché antiguo:', key);
              return caches.delete(key);
            }
          })
        );
      })
      .then(() => {
        console.log('✅ Cachés limpios');
        return self.clients.claim();
      })
      .then(() => self.clients.matchAll())
      .then(clients => {
        console.log('📲 Service Worker actualizado - Clientes notificados:', clients.length);
        clients.forEach(client => {
          client.postMessage({
            type: 'APP_UPDATE_READY',
            version: CACHE_NAME
          });
        });
      })
      .catch(err => {
        console.error('❌ Error en activación:', err);
      })
  );
});

// FETCH v72.0: Network-first para código/datos, fallback offline a caché
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const isHTML = e.request.url.includes('.html') || url.pathname.endsWith('/');
  const isAsset = /\.(js|mjs|css|json|woff|woff2|ttf)$/i.test(url.pathname);
  const isImage = /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(url.pathname);

  // HTML: Intentar red primero, fallback a caché
  if (isHTML) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then(res => {
          if (res.ok) {
            // Actualizar caché con nueva versión
            caches.open(CACHE_NAME).then(cache => cache.put(e.request, res.clone()));
            return res;
          }
          // Si la red falla, intentar caché (ignoreSearch: ignorar ?v=timestamp)
          return caches.match(e.request, { ignoreSearch: true }) || res;
        })
        .catch(() => {
          // Sin internet: servir desde caché (ignoreSearch: ignorar ?v=timestamp)
          return caches.match(e.request, { ignoreSearch: true }).then(res => {
            if (res) {
              console.log('📱 Sirviendo desde caché (offline):', url.pathname);
              return res;
            }
            // Si ni caché, página offline minimalista
            console.warn('⚠️ Archivo no disponible offline:', url.pathname);
            return new Response(
              '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Universae Offline</title></head>' +
              '<body style="font-family:sans-serif;padding:20px;background:#f5f5f5;">' +
              '<h1>⚠️ Sin conexión a Internet</h1>' +
              '<p>Universae está funcionando en modo offline. Los datos disponibles están en caché.</p>' +
              '<p>Intenta recarga (Cmd+R) cuando recuperes conexión.</p>' +
              '</body></html>',
              { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 200 }
            );
          });
        })
    );
  }
  // JS/CSS/Data: Red primero para que los deploys de Vercel se vean al instante.
  else if (isAsset) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then(res => {
          if (res.ok) {
            caches.open(CACHE_NAME).then(cache => cache.put(e.request, res.clone()));
          }
          return res;
        })
        .catch(err => {
          console.warn('📱 Asset desde caché offline:', url.pathname, err.message);
          return caches.match(e.request, { ignoreSearch: true }).then(response => {
            if (response) return response;
            return new Response('console.log("Asset offline");', {
              headers: { 'Content-Type': 'application/javascript' },
              status: 200
            });
          });
        })
    );
  }
  // Imágenes: Cache first, fallback a placeholder
  else if (isImage) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true })
        .then(response => response || fetch(e.request, { cache: 'no-store' }).then(res => {
          if (res.ok) {
            caches.open(CACHE_NAME).then(c => c.put(e.request, res.clone()));
          }
          return res;
        }))
        .catch(() => {
          // Placeholder transparent PNG si falla
          return new Response(
            new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]),
            { headers: { 'Content-Type': 'image/png' } }
          );
        })
    );
  }
  // Los PDFs descargados por el usuario se conservan entre versiones de la app.
  else if (/\.pdf$/i.test(url.pathname)) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).catch(async () => {
        const cached = await caches.open(PDF_CACHE).then(cache => cache.match(e.request, { ignoreSearch: true }));
        return cached || new Response('PDF no guardado para uso sin conexion', { status: 503 });
      })
    );
  }
  // Otros: Network first
  else {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
  }
});

// Mensajes: Comunicación bidireccional con la app
self.addEventListener('message', (event) => {
  const message = event.data || {};
  const type = typeof message === 'string' ? message : message.type;
  const data = typeof message === 'string' ? undefined : message.data;

  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  else if (type === 'ONLINE_STATUS_CHANGED') {
    console.log('📡 Estado de conexión:', data.online ? 'ONLINE ✅' : 'OFFLINE ❌');
    // Notificar a todos los clientes sobre cambio de conexión
    self.clients.matchAll().then(clients => {
      clients.forEach(client => {
        client.postMessage({
          type: 'CONNECTION_STATUS',
          online: data.online
        });
      });
    });
  }
  else if (type === 'CACHE_STATUS_CHECK') {
    // Verificar qué está en caché
    caches.open(CACHE_NAME).then(cache => {
      cache.keys().then(requests => {
        event.ports[0].postMessage({
          type: 'CACHE_STATUS',
          count: requests.length,
          cached: requests.map(r => r.url)
        });
      });
    });
  }
});
