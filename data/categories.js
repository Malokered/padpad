// รายชื่อหมวด — หน้าเลือกหมวดสร้างปุ่มจากรายการนี้อัตโนมัติ
//
// ช่องที่ใช้ได้ต่อหมวด:
//   id             ภาษาอังกฤษ ไม่ซ้ำกัน
//   name           ชื่อที่แสดงบนปุ่มหมวด
//   emoji          ไอคอนบนปุ่มหมวด
//   items          รายการเมนูจากไฟล์ข้อมูล (เช่น FOOD จาก data/food.js)
//   resultHeading  หัวข้อหน้าผลลัพธ์ (ไม่ใส่ = "วันนี้ได้...")
//   searchSuffix   คำต่อท้ายชื่อผู้ชนะ ตอนค้นใน Google Maps (ไม่ใส่ = " ใกล้ฉัน")
//   mapsLabel      ข้อความบนปุ่ม Google Maps หน้าผลลัพธ์ (ไม่ใส่ = "📍 หาร้านใกล้ฉัน")
//
// เพิ่มหมวดใหม่:
//   1. สร้างไฟล์ข้อมูล เช่น data/travel.js (ดู data/dessert.js เป็นตัวอย่าง)
//   2. เพิ่ม <script src="data/travel.js"></script> ใน index.html ก่อนบรรทัด categories.js
//   3. เพิ่ม 1 บรรทัดด้านล่าง
//   4. ใส่รูปใน images/<id หมวด>/

const CATEGORIES = [
  { id: "food",    name: "อาหาร",                emoji: "🍜", items: FOOD,    resultHeading: "วันนี้กิน...", searchSuffix: " ใกล้ฉัน" },
  { id: "dessert", name: "ของหวาน & เครื่องดื่ม", emoji: "🧋", items: DESSERT, resultHeading: "วันนี้ฟิน...", searchSuffix: " ใกล้ฉัน" },
  { id: "activity", name: "วันนี้ทำอะไรดี",       emoji: "🎯", items: ACTIVITY, resultHeading: "วันนี้ไป...",  searchSuffix: " ใกล้ฉัน", mapsLabel: "📍 หาที่ใกล้ฉัน" },
];
