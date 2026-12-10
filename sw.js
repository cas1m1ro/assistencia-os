const CACHE_NAME = 'startcell-offline-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// Instala e salva o sistema no cache do PC
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Limpa caches antigos quando você atualizar o sistema
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Intercepta o carregamento: tenta internet primeiro (para pegar atualizações); se estiver offline, entrega o cache
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Não faz cache das chamadas da API do Google Apps Script / Gemini
  if (event.request.url.includes('script.google.com') || event.request.url.includes('generativelanguage.googleapis.com')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
