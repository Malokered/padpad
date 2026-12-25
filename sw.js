// Service Worker ของแอป "ปัดๆ" — ทำให้ติดตั้งลงมือถือและเล่นแบบออฟไลน์ได้
const CACHE_NAME = "padpad-v3";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./custom-store.js",
  "./app.js",
  "./manifest.json",
  "./data/categories.js",
  "./data/food.js",
  "./data/dessert.js",
  "./data/activity.js",
  "./fonts/fonts.css",
  "./fonts/kanit-500-thai.woff2",
  "./fonts/kanit-500-latin.woff2",
  "./fonts/kanit-600-thai.woff2",
  "./fonts/kanit-600-latin.woff2",
  "./fonts/kanit-700-thai.woff2",
  "./fonts/kanit-700-latin.woff2",
  "./fonts/sarabun-400-thai.woff2",
  "./fonts/sarabun-400-latin.woff2",
  "./fonts/sarabun-500-thai.woff2",
  "./fonts/sarabun-500-latin.woff2",
  "./fonts/sarabun-600-thai.woff2",
  "./fonts/sarabun-600-latin.woff2",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

function isStaticAsset(pathname) {
  return (
    pathname.includes("/fonts/") ||
    pathname.includes("/icons/") ||
    pathname.includes("/images/")
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // รูปภาพ ฟอนต์ และไอคอน: Cache-First (โหลดเร็ว และเก็บเข้าแคชอัตโนมัติเมื่อเปิดดู)
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // โค้ดแอปและข้อมูลเมนู: Network-First (ออนไลน์ได้เวอร์ชันล่าสุด ออฟไลน์ใช้จากแคช)
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
  );
});
