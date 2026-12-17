// เมนูอาหาร
// เพิ่มเมนูใหม่: เพิ่ม 1 บรรทัดด้านล่าง แล้วใส่รูปชื่อเดียวกับ id ใน images/food/
// ถ้ายังไม่มีรูป การ์ดจะแสดงพื้นสีพร้อมชื่อเมนูแทน
// credit / sourceUrl: เครดิตรูป แสดงมุมรูปบนการ์ด และต้องเพิ่มใน CREDITS.md ด้วย

const FOOD = [
  { id: "pad-thai",       name: "ผัดไทย",            image: "images/food/pad-thai.webp",       credit: "ภาพโดย Takeaway / Wikimedia Commons / CC BY-SA 3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Phat_Thai_kung_Chang_Khien_street_stall.jpg" },
  { id: "tom-yum-goong",  name: "ต้มยำกุ้ง",          image: "images/food/tom-yum-goong.webp",  credit: "ภาพโดย Takeaway / Wikimedia Commons / CC BY-SA 3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Tom_yam_kung_maenam.jpg" },
  { id: "som-tum",        name: "ส้มตำ",             image: "images/food/som-tum.webp",        credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "khao-man-gai",   name: "ข้าวมันไก่",         image: "images/food/khao-man-gai.webp",   credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "kaprao-moo",     name: "ข้าวกะเพราหมูกรอบ",    image: "images/food/kaprao-moo.webp",     credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "khao-pad",       name: "ข้าวผัด",            image: "images/food/khao-pad.webp",       credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "green-curry",    name: "แกงเขียวหวาน",       image: "images/food/green-curry.webp",    credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "tom-kha-gai",    name: "ต้มข่าไก่",          image: "images/food/tom-kha-gai.webp",    credit: "ภาพโดย Evan Joshua Swigart / Wikimedia Commons / CC BY 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Flickr_preppybyday_4711943668--Tom_kha_gai.jpg" },
  { id: "boat-noodles",   name: "ก๋วยเตี๋ยวเรือ",       image: "images/food/boat-noodles.webp",   credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "khao-ka-moo",    name: "ข้าวขาหมู",          image: "images/food/khao-ka-moo.webp",    credit: "ภาพโดย Amin / Wikimedia Commons / CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Khao_kha_mu_thailand.jpg" },
  { id: "khao-moo-daeng", name: "ข้าวหมูแดง",         image: "images/food/khao-moo-daeng.webp", credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "larb",           name: "ลาบ",               image: "images/food/larb.webp",           credit: "ภาพโดย Jpatokal / Wikimedia Commons / CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:LaoFood_LarbNeua.JPG" },
  { id: "fried-chicken",  name: "ไก่ทอด",             image: "images/food/fried-chicken.webp",  credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "moo-kata",       name: "หมูกระทะ",           image: "images/food/moo-kata.webp",       credit: "ภาพโดย Takeaway / Wikimedia Commons / CC BY-SA 3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Mu_kratha.jpg" },
  { id: "shabu",          name: "ชาบู",               image: "images/food/shabu.webp",          credit: "ภาพโดย jimg944 / Wikimedia Commons / CC BY 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Shabu-shabu-01.jpg" },
  { id: "sushi",          name: "ซูชิ",               image: "images/food/sushi.webp",          credit: "ภาพโดย chidorian / Wikimedia Commons / CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Sushi_platter.jpg" },
  { id: "ramen",          name: "ราเมง",              image: "images/food/ramen.webp",          credit: "ภาพโดย Quercus acuta / Wikimedia Commons / CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Shoyu_Ramen%EF%BC%88Tokyo_Ramen%EF%BC%89_-_01.jpg" },
  { id: "pizza",          name: "พิซซ่า",              image: "images/food/pizza.webp",          credit: "ภาพโดย igorovsyannykov / Wikimedia Commons / CC0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Pizza-3007395.jpg" },
  { id: "burger",         name: "เบอร์เกอร์",           image: "images/food/burger.webp",         credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "steak",          name: "สเต๊ก",              image: "images/food/steak.webp",          credit: "ภาพโดย Jon Sullivan / Wikimedia Commons / Public domain", sourceUrl: "https://commons.wikimedia.org/wiki/File:Steak_with_shitaki_mushrooms.jpg" },
  { id: "khao-soi",       name: "ข้าวซอย",            image: "images/food/khao-soi.webp",       credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "pad-see-ew",     name: "ผัดซีอิ๊ว",            image: "images/food/pad-see-ew.webp",     credit: "ภาพโดย stu_spivack / Wikimedia Commons / CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Pad_see_ew.jpg" },
  { id: "rad-na",         name: "ราดหน้า",            image: "images/food/rad-na.webp",         credit: "ภาพโดย Takeaway / Wikimedia Commons / CC BY-SA 3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Kuai-tiao_rat_na_mu.JPG" },
  { id: "jok",            name: "โจ๊ก",               image: "images/food/jok.webp",            credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "khai-jiao",      name: "ข้าวไข่เจียว",         image: "images/food/khai-jiao.webp",      credit: "ภาพโดย Bitterschoko / Wikimedia Commons / CC0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Khao_khaichiao_(omelette_with_rice),_Bangkok,_2018-05-15.jpg" },
  { id: "suki",           name: "สุกี้น้ำ",              image: "images/food/suki.webp",           credit: "ภาพโดย Nissy-KITAQ / Wikimedia Commons / CC BY-SA 3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Thai_Suki_of_MK_Restaurant.JPG" },
  { id: "yum-woon-sen",   name: "ยำวุ้นเส้น",           image: "images/food/yum-woon-sen.webp",   credit: "ภาพโดย Takeaway / Wikimedia Commons / CC BY-SA 3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Yam_wunsen.jpg" },
  { id: "moo-ping",       name: "หมูปิ้งข้าวเหนียว",     image: "images/food/moo-ping.webp",       credit: "ภาพโดย Phoebus 28 / Wikimedia Commons / CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Mu_ping.jpg" },
  { id: "dim-sum",        name: "ติ่มซำ",              image: "images/food/dim-sum.webp",        credit: "ภาพสร้างด้วย AI", sourceUrl: "" },
  { id: "spaghetti",      name: "สปาเกตตี้",           image: "images/food/spaghetti.webp",      credit: "ภาพโดย Triplec85 / Wikimedia Commons / CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Spaghetti_Bolognese_von_Unico_Tauberbischofsheim.jpg" },
];
