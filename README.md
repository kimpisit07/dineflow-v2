# 🍜 DineFlow — ระบบเมนูร้านอาหาร & สั่งอาหารผ่าน QR

> Full-Stack Web App สำหรับพอร์ตโฟลิโอ — ลูกค้าสแกน QR ที่โต๊ะ ดูเมนู สั่งอาหารเอง
> และร้านมีระบบหลังบ้านจัดการเมนู/ออเดอร์/ดูยอดขาย

**Stack:** React + Vite + Tailwind CSS · Node.js + Express · MongoDB Atlas · JWT
**ของฟรี 100%:** MongoDB Atlas (Free Tier) + JWT (Auth เอง) + Vercel + Render

---

## ✨ ฟีเจอร์

### ฝั่งลูกค้า (Customer)
- 🏠 หน้า Landing แบบมืออาชีพ พร้อมนำไปเสนอลูกค้า
- 📱 เมนูอาหารแยกหมวดหมู่ + ค้นหา + แท็ก (แนะนำ/เผ็ด/ยอดนิยม)
- 🛒 ตะกร้าสินค้า (จำของในตะกร้าแม้รีเฟรช) + ใส่หมายเหตุถึงครัว
- 🧾 ติดตามสถานะออเดอร์แบบเรียลไทม์ (auto-refresh)

### ฝั่งร้าน (Admin)
- 🔐 ระบบล็อกอินด้วย JWT
- 🔔 **เสียงแจ้งเตือนออเดอร์ใหม่** — ดังทุกหน้าหลังบ้าน สังเคราะห์ด้วย Web Audio API
  (ไม่ต้องมีไฟล์เสียง) พร้อมการ์ดแจ้งเตือน, badge นับออเดอร์ที่ยังไม่ได้เปิดดู,
  ชื่อแท็บกะพริบตอนสลับไปแอปอื่น และปุ่มเปิด/ปิดเสียง (จำค่าไว้ในเครื่อง)
- 📊 Dashboard สรุปยอดขายวันนี้ + เมนูขายดี Top 5
- 📋 จัดการออเดอร์ (รับ → ปรุง → เสิร์ฟ → รับเงิน) พร้อม auto-refresh
- 🍽️ จัดการเมนู (เพิ่ม/แก้ไข/ลบ/ปิดเมนูหมด) แบบ CRUD เต็มรูปแบบ
- 🏷️ จัดการหมวดหมู่

### แบรนด์ดิ้ง
- 🎨 โลโก้ SVG ใหม่ (ชาม + คลื่นไอหอม) เปลี่ยนสีตามธีมแบรนด์อัตโนมัติ
  พร้อม favicon ชุดเดียวกัน — rebrand ให้ลูกค้าแต่ละรายได้จากไฟล์ `src/config/brand.js` ไฟล์เดียว

---

## 📁 โครงสร้างโปรเจกต์

```
claude web/
├── backend/                 # Node.js + Express API
│   ├── server.js            # จุดเริ่มต้นเซิร์ฟเวอร์
│   ├── render.yaml          # ตั้งค่า deploy บน Render
│   └── src/
│       ├── config/db.js     # เชื่อมต่อ MongoDB
│       ├── models/          # Schema: User, Category, MenuItem, Order
│       ├── controllers/     # Logic การทำงานของแต่ละ route
│       ├── routes/          # เส้นทาง API
│       ├── middleware/      # auth (JWT) + error handling
│       ├── utils/           # asyncHandler, generateToken
│       └── seed/seed.js     # ใส่ข้อมูลตัวอย่าง
│
└── frontend/                # React + Vite + Tailwind
    ├── vercel.json          # ตั้งค่า deploy บน Vercel
    └── src/
        ├── pages/
        │   ├── customer/    # Landing, Menu, OrderStatus
        │   └── admin/       # Login, Dashboard, Orders, Menu, Category
        ├── components/      # UI ที่ใช้ซ้ำ (การ์ด, modal, ฯลฯ)
        ├── context/         # AuthContext + CartContext (state ส่วนกลาง)
        ├── api/axios.js     # ตัวเรียก API (แนบ token อัตโนมัติ)
        ├── utils/           # จัดรูปแบบราคา + ตัวช่วยโหลดรูป
        └── assets/images/   # 📸 รูปภาพ (ดู README.md ในโฟลเดอร์นี้)
```

---

## 🚀 วิธีรันบนเครื่อง (Local Setup)

### เตรียมของ
- ติดตั้ง [Node.js](https://nodejs.org/) เวอร์ชัน 18 ขึ้นไป (มีแล้ว ✅)
- บัญชี [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) (ฟรี)

### ขั้นที่ 1 — ขอ Connection String จาก MongoDB Atlas (ฟรี)
1. สมัคร/ล็อกอิน [MongoDB Atlas](https://cloud.mongodb.com)
2. สร้าง **Free Cluster (M0)** → เลือก region ใกล้ ๆ (เช่น Singapore)
3. เมนู **Database Access** → สร้าง user + รหัสผ่าน (จดไว้)
4. เมนู **Network Access** → กด *Add IP* → เลือก **Allow access from anywhere** (`0.0.0.0/0`)
5. กลับไปที่ Cluster → กด **Connect** → **Drivers** → คัดลอก URI
   หน้าตาแบบ: `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?...`

### ขั้นที่ 2 — ตั้งค่าและรัน Backend
```bash
cd backend
npm install                 # ติดตั้ง dependencies

cp .env.example .env         # (Windows PowerShell: copy .env.example .env)
```
เปิดไฟล์ `.env` แล้วแก้ 2 ค่านี้:
- `MONGO_URI` = วาง URI จาก Atlas (อย่าลืมแทน `<password>` และเติม `/dineflow` ก่อน `?`)
- `JWT_SECRET` = พิมพ์ข้อความสุ่มยาว ๆ อะไรก็ได้

```bash
npm run seed                 # ใส่ข้อมูลตัวอย่าง (เมนู + แอดมิน)
npm run dev                  # รันเซิร์ฟเวอร์ที่ http://localhost:5000
```
> ✅ ถ้าขึ้น `MongoDB connected` และ `Server running...` แปลว่าสำเร็จ

### ขั้นที่ 3 — ตั้งค่าและรัน Frontend (เปิด Terminal ใหม่)
```bash
cd frontend
npm install
npm run dev                  # รันที่ http://localhost:5173
```

### ขั้นที่ 4 — เปิดใช้งาน 🎉
- **ฝั่งลูกค้า:** http://localhost:5173/menu?table=5
- **ฝั่งร้าน:** http://localhost:5173/admin/login
  - อีเมล: `admin@dineflow.com`
  - รหัสผ่าน: `123456`

---

## 🧠 ระบบทำงานยังไง (สรุปสำหรับเรียนรู้)

1. **ลูกค้าสแกน QR** → เปิดลิงก์ `/menu?table=<เลขโต๊ะ>` (เลขโต๊ะติดมากับ URL)
2. Frontend เรียก `GET /api/menu` และ `/api/categories` มาแสดง
3. ลูกค้าเลือกของ → เก็บใน **CartContext** (sync ลง localStorage กันหาย)
4. กดสั่ง → `POST /api/orders` — **Backend คำนวณราคาใหม่จาก DB เอง** (กันปลอมราคา)
5. ลูกค้าถูกพาไปหน้า `/order/:id` ที่ **poll สถานะทุก 5 วิ**
6. ฝั่งร้านล็อกอิน (ได้ **JWT** เก็บใน localStorage) → ทุก request แนบ `Authorization: Bearer <token>`
7. หน้า Orders **poll ทุก 7 วิ** เห็นออเดอร์ใหม่ → กดเปลี่ยนสถานะ → ลูกค้าเห็นอัปเดต

> **ทำไมใช้ polling แทน WebSocket?** เพราะฟรีและง่ายต่อการ deploy บน Render Free Tier
> (ถ้าจะอัปเกรดเป็น realtime จริง ค่อยเพิ่ม Socket.IO ทีหลังได้)

---

## 🌐 วิธี Deploy จริง (ฟรีทั้งหมด)

เรา deploy แยกกัน: **Backend → Render**, **Frontend → Vercel**

### A. Deploy Backend บน Render
1. push โค้ดขึ้น GitHub
2. ไปที่ [Render](https://render.com) → **New +** → **Web Service** → เชื่อม repo
3. ตั้งค่า:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. ไปที่แท็บ **Environment** เพิ่มตัวแปร:
   - `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`
   - `CLIENT_URL` = URL ของ frontend (ใส่ทีหลังหลัง deploy Vercel เสร็จ)
5. กด Deploy → จะได้ URL เช่น `https://dineflow-api.onrender.com`
6. รัน seed ครั้งแรก: ที่ Render เปิด **Shell** แล้วพิมพ์ `npm run seed`

> 💤 หมายเหตุ: Render Free Tier จะ "หลับ" เมื่อไม่มีคนใช้ ~15 นาที
> request แรกหลังหลับจะช้า ~30 วิ (ปกติของแพลนฟรี)

### B. Deploy Frontend บน Vercel
1. ไปที่ [Vercel](https://vercel.com) → **Add New** → **Project** → เชื่อม repo
2. ตั้งค่า:
   - **Root Directory:** `frontend`
   - Framework: **Vite** (Vercel ตรวจให้อัตโนมัติ)
3. เพิ่ม Environment Variable:
   - `VITE_API_URL` = `https://dineflow-api.onrender.com/api` (URL backend + `/api`)
4. กด Deploy → ได้ URL เช่น `https://dineflow.vercel.app`
5. **กลับไปที่ Render** อัปเดต `CLIENT_URL` ให้เป็น URL ของ Vercel (เพื่อให้ CORS ผ่าน)

### C. ทำ QR Code สำหรับแต่ละโต๊ะ
สร้าง QR ที่ชี้ไปยัง `https://dineflow.vercel.app/menu?table=5` (เปลี่ยนเลขโต๊ะ)
ใช้เว็บฟรีอย่าง [qr-code-generator.com](https://www.qr-code-generator.com/) แล้วพิมพ์วางที่โต๊ะ

---

## 🔑 บัญชีทดลอง
| Role  | Email                | Password |
| ----- | -------------------- | -------- |
| Admin | admin@dineflow.com   | 123456   |

## 🎨 การปรับแบรนด์ให้ลูกค้าแต่ละราย (Rebranding)
เปลี่ยน **ชื่อร้าน + สีแบรนด์ + โลโก้** ได้จากไฟล์เดียว: [`frontend/src/config/brand.js`](frontend/src/config/brand.js)
- `name` — ชื่อร้าน (เปลี่ยนทั้งเว็บ + ชื่อแท็บเบราว์เซอร์)
- `defaultTheme` — เลือกธีมสี: `sunset` 🧡 · `ruby` ❤️ · `forest` 🌿 · `berry` 🍓 · `royal` 💜
- `showThemeSwitcher` — เปิดปุ่ม 🎨 มุมขวาล่างเพื่อสลับสีสด ๆ ตอนพรีเซนต์ (ปิดตอนใช้จริง)
- ใส่โลโก้จริง: วาง `logo.png` ที่ `frontend/src/assets/images/`

ระบบสีใช้ **CSS Variables** ทำให้เปลี่ยนธีมได้ทั้งเว็บทันทีโดยไม่ต้องแก้โค้ด UI

## 📸 การใส่รูปภาพ
ดูคู่มือละเอียดที่ [`frontend/src/assets/images/README.md`](frontend/src/assets/images/README.md)
(ตอนนี้ไม่มีรูปก็ใช้งานได้ ระบบแสดง Placeholder สวย ๆ ให้อัตโนมัติ)

---
สร้างด้วย ❤️ เพื่อเป็น Master Portfolio
