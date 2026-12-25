// วันนี้ทำอะไรดี — กิจกรรมนอกบ้าน (ทุกอย่างค้นหาใน Google Maps ได้)
// เพิ่มกิจกรรมใหม่: เพิ่ม 1 บรรทัดด้านล่าง แล้วใส่รูปชื่อเดียวกับ id ใน images/activity/
// ถ้ายังไม่มีรูป การ์ดจะแสดงพื้นเหลืองพร้อมชื่อกิจกรรมแทน
// ตั้งชื่อ (name) ให้ค้นใน Google Maps ได้ เพราะปุ่ม "หาที่ใกล้ฉัน" จะค้นคำว่า "<name> ใกล้ฉัน"
// credit / sourceUrl: เครดิตรูป (ไม่แสดงบนหน้าจอ) ต้องเพิ่มใน CREDITS.md ด้วย

const ACTIVITY = [
  { id: "movie",           name: "ดูหนัง", image: "images/activity/movie.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "cafe",            name: "คาเฟ่", image: "images/activity/cafe.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "night-market",    name: "ตลาดนัดกลางคืน", image: "images/activity/night-market.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "mall",            name: "เดินห้าง", image: "images/activity/mall.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "karaoke",         name: "ร้องคาราโอเกะ", image: "images/activity/karaoke.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "bowling",         name: "โบว์ลิ่ง", image: "images/activity/bowling.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "park",            name: "สวนสาธารณะ", image: "images/activity/park.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "massage",         name: "นวดแผนไทย", image: "images/activity/massage.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "spa",             name: "สปา", image: "images/activity/spa.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "board-game-cafe", name: "บอร์ดเกมคาเฟ่", image: "images/activity/board-game-cafe.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "escape-room",     name: "ห้องปริศนา", image: "images/activity/escape-room.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "museum",          name: "พิพิธภัณฑ์", image: "images/activity/museum.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "art-gallery",     name: "แกลเลอรีศิลปะ", image: "images/activity/art-gallery.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "aquarium",        name: "อควาเรียม", image: "images/activity/aquarium.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "zoo",             name: "สวนสัตว์", image: "images/activity/zoo.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "temple",          name: "ไหว้พระที่วัด", image: "images/activity/temple.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "bookstore",       name: "ร้านหนังสือ", image: "images/activity/bookstore.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "arcade",          name: "ตู้เกม", image: "images/activity/arcade.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "ice-skating",     name: "ลานสเก็ตน้ำแข็ง", image: "images/activity/ice-skating.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "swimming",        name: "สระว่ายน้ำ", image: "images/activity/swimming.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "gym",             name: "ฟิตเนส", image: "images/activity/gym.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "badminton",       name: "ตีแบดมินตัน", image: "images/activity/badminton.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "cycling",         name: "ปั่นจักรยาน", image: "images/activity/cycling.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "trampoline",      name: "แทรมโพลีน", image: "images/activity/trampoline.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "go-kart",         name: "โกคาร์ท", image: "images/activity/go-kart.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "concert",         name: "ดูคอนเสิร์ต", image: "images/activity/concert.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "pottery",         name: "ปั้นเซรามิก", image: "images/activity/pottery.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "picnic",          name: "ปิกนิก", image: "images/activity/picnic.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "waterfall",       name: "น้ำตก", image: "images/activity/waterfall.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "fishing",         name: "บ่อตกปลา", image: "images/activity/fishing.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
];
