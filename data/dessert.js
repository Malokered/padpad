// ของหวานและเครื่องดื่ม
// เพิ่มเมนูใหม่: เพิ่ม 1 บรรทัดด้านล่าง แล้วใส่รูปชื่อเดียวกับ id ใน images/dessert/
// ถ้ายังไม่มีรูป การ์ดจะแสดงพื้นเหลืองพร้อมชื่อเมนูแทน
// รูปทั้ง 30 รูปตอนนี้เจ้าของสร้างด้วย AI (ต้นฉบับขนาดเต็มอยู่ใน PADPADapp-originals/dessert/)
// credit / sourceUrl: เครดิตรูป (ไม่แสดงบนหน้าจอ) ต้องเพิ่มใน CREDITS.md ด้วย

const DESSERT = [
  { id: "bubble-tea",        name: "ชานมไข่มุก",          image: "images/dessert/bubble-tea.webp",        credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "thai-tea",          name: "ชาไทยเย็น",           image: "images/dessert/thai-tea.webp",          credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "iced-coffee",       name: "กาแฟเย็น",            image: "images/dessert/iced-coffee.webp",       credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "cocoa",             name: "โกโก้เย็น",            image: "images/dessert/cocoa.webp",             credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "matcha-latte",      name: "มัทฉะลาเต้",           image: "images/dessert/matcha-latte.webp",      credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "italian-soda",      name: "อิตาเลียนโซดา",        image: "images/dessert/italian-soda.webp",      credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "smoothie",          name: "สมูทตี้ผลไม้",          image: "images/dessert/smoothie.webp",          credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "coconut-shake",     name: "มะพร้าวปั่น",           image: "images/dessert/coconut-shake.webp",     credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "bingsu",            name: "บิงซู",                image: "images/dessert/bingsu.webp",            credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "ice-cream",         name: "ไอศกรีม",              image: "images/dessert/ice-cream.webp",         credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "pang-yen",          name: "ปังเย็น",              image: "images/dessert/pang-yen.webp",          credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "roti",              name: "โรตี",                 image: "images/dessert/roti.webp",              credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "mango-sticky-rice", name: "ข้าวเหนียวมะม่วง",      image: "images/dessert/mango-sticky-rice.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "bua-loi",           name: "บัวลอย",               image: "images/dessert/bua-loi.webp",           credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "tub-tim-krob",      name: "ทับทิมกรอบ",           image: "images/dessert/tub-tim-krob.webp",      credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "lod-chong",         name: "ลอดช่อง",              image: "images/dessert/lod-chong.webp",         credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "khanom-krok",       name: "ขนมครก",               image: "images/dessert/khanom-krok.webp",       credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "tao-huay",          name: "เต้าฮวย",              image: "images/dessert/tao-huay.webp",          credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "chao-kuay",         name: "เฉาก๊วยนมสด",          image: "images/dessert/chao-kuay.webp",         credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "pa-tong-go",        name: "ปาท่องโก๋จิ้มสังขยา",    image: "images/dessert/pa-tong-go.webp",        credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "honey-toast",       name: "ฮันนี่โทสต์",           image: "images/dessert/honey-toast.webp",       credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "pancake",           name: "แพนเค้ก",              image: "images/dessert/pancake.webp",           credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "waffle",            name: "วาฟเฟิล",              image: "images/dessert/waffle.webp",            credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "crepe",             name: "เครปญี่ปุ่น",           image: "images/dessert/crepe.webp",             credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "cake",              name: "เค้ก",                 image: "images/dessert/cake.webp",              credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "brownie",           name: "บราวนี่",              image: "images/dessert/brownie.webp",           credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "donut",             name: "โดนัท",                image: "images/dessert/donut.webp",             credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "croissant",         name: "ครัวซองต์",             image: "images/dessert/croissant.webp",         credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "churros",           name: "ชูโรส",                image: "images/dessert/churros.webp",           credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "tiramisu",          name: "ทีรามิสุ",              image: "images/dessert/tiramisu.webp",          credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
];
