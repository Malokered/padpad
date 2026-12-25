// จัดเก็บหมวดที่ผู้ใช้สร้างเองใน IndexedDB พร้อมย่อ/บีบอัดรูปอัตโนมัติ (4:3, 800x600)
const CustomStore = (() => {
  const DB_NAME = "padpad-custom-db";
  const DB_VERSION = 1;
  const STORE_NAME = "categories";

  const IMG_W = 800;
  const IMG_H = 600;
  const IMG_QUALITY = 0.82;

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("เบราว์เซอร์นี้ไม่รองรับการเก็บข้อมูลในเครื่อง"));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("เปิดฐานข้อมูลไม่สำเร็จ"));
    });
    return dbPromise;
  }

  async function loadAll() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => {
          const list = (req.result || []).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return [];
    }
  }

  async function save(category) {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(category);
      tx.oncomplete = () => resolve(category);
      tx.onerror = () => reject(tx.error || new Error("บันทึกไม่สำเร็จ"));
    });
  }

  async function remove(id) {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("ลบไม่สำเร็จ"));
    });
  }

  // โหลดไฟล์รูปเป็น HTMLImageElement
  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("ไม่สามารถอ่านไฟล์รูปนี้ได้"));
      };
      img.src = url;
    });
  }

  // ครอบกลางเป็น 4:3 และย่อขนาดสูงสุด 800x600 เพื่อประหยัดพื้นที่และโหลดเร็ว
  async function compressImageFile(file) {
    const img = await loadImageFromFile(file);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) throw new Error("รูปภาพไม่ถูกต้อง");

    const targetRatio = IMG_W / IMG_H;
    const srcRatio = srcW / srcH;

    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;

    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }

    const outW = Math.min(IMG_W, Math.round(sw));
    const outH = Math.round(outW / targetRatio);

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFC300";
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

    let dataUrl = canvas.toDataURL("image/webp", IMG_QUALITY);
    // เบราว์เซอร์เก่าบางตัวไม่รองรับ webp จะคืนเป็น image/png แทน → ใช้ jpeg แทนให้ไฟล์เล็ก
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", IMG_QUALITY);
    }
    return dataUrl;
  }

  return { loadAll, save, remove, compressImageFile };
})();
