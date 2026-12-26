const CACHE = 'clinic-hub-v2';
const ARQUIVOS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ARQUIVOS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function(e){
  var url = new URL(e.request.url);
  /* só guarda arquivos do próprio site; dados e login do banco nunca ficam em cache */
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function(resp){
      var copia = resp.clone();
      caches.open(CACHE).then(function(c){ c.put(e.request, copia); });
      return resp;
    }).catch(function(){ return caches.match(e.request); })
  );
});

/* avisos: mostra o resumo recebido do servidor */
self.addEventListener('push', function(e){
  var dados = {};
  try { dados = e.data ? e.data.json() : {}; } catch (err) { dados = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(dados.title || 'Clinic Hub', {
    body: dados.body || '',
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    tag: 'agenda-do-dia',
    renotify: true,
    data: { url: dados.url || './' }
  }));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var destino = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(lista){
    for (var i = 0; i < lista.length; i++) {
      if ('focus' in lista[i]) return lista[i].focus();
    }
    return clients.openWindow(destino);
  }));
});
