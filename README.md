# Bangkok POS

ระบบ Point of Sale สำหรับธุรกิจรับซื้อเศษโลหะ (Scrap Metal) — Mobile Web App

สร้างด้วย T3 Stack: Next.js 15 + tRPC + NextAuth v5 + Prisma + MySQL

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| API | tRPC 11 |
| Auth | NextAuth v5 (Credentials) |
| ORM | Prisma 6 |
| Database | MySQL 8.0 (Docker) |
| Styling | Tailwind CSS v4 |
| Validation | Zod |

---

## หน้าที่มีในระบบ

| Path | หน้า | คำอธิบาย |
|------|------|----------|
| `/dashboard` | Dashboard | ภาพรวมสถิติ รายรับ-รายจ่าย |
| `/dashboard/purchase-orders` | ใบรับซื้อ | สร้าง/จัดการใบรับซื้อเศษโลหะ |
| `/dashboard/sale-lots` | Lot ขาย | สร้าง/จัดการ Lot ขายสินค้า |
| `/dashboard/catalog` | แคตตาล็อก | รายการสินค้ามาตรฐานและราคา |
| `/dashboard/inventory` | สต็อก | โอนสต็อกระหว่างสาขา |
| `/dashboard/categories` | หมวดหมู่ | จัดการหมวดหมู่สินค้า |
| `/dashboard/products` | สินค้า | จัดการสินค้าแต่ละสาขา |
| `/dashboard/sellers` | ผู้ขาย | ทะเบียนผู้ขายเศษโลหะ |
| `/dashboard/expenses` | ค่าใช้จ่าย | บันทึกค่าใช้จ่ายรายวัน |
| `/dashboard/branches` | สาขา | จัดการข้อมูลสาขา |

---

## โครงสร้างฐานข้อมูล (หลัก)

- **Branch** — สาขา (FIFO / Weighted Average)
- **Seller** — ผู้ขายเศษโลหะ (มี blacklist)
- **Category / CatalogItem** — หมวดหมู่และแคตตาล็อกสินค้า
- **PurchaseOrder** — ใบรับซื้อ (DRAFT → CONFIRMED → CANCELLED)
- **SaleLot** — Lot ขายสินค้า พร้อมคำนวณ FIFO cost
- **StockTransfer** — โอนสต็อกระหว่างสาขา
- **BusinessExpense** — ค่าใช้จ่ายทางธุรกิจ
- **User / Account / Session** — NextAuth v5 (role: ADMIN, MANAGER, STAFF, VIEWER)

---

## วิธีติดตั้งและรัน

### ข้อกำหนดเบื้องต้น
- Node.js 20+
- Docker + Docker Compose

### 1. Clone และติดตั้ง dependencies

```bash
git clone https://github.com/Dr-SoloDev/bangkok-pos.git
cd bangkok-pos
npm install
```

### 2. ตั้งค่า Environment Variables

```bash
cp .env.example .env
```

แก้ไข `.env`:

```env
AUTH_SECRET="your-secret-here"   # สร้างด้วย: npx auth secret
DATABASE_URL="mysql://bangkok:bangkok_dev_2024@localhost:3306/bangkok_pos"
```

### 3. เริ่ม Database (Docker)

```bash
docker compose up -d
```

phpMyAdmin จะพร้อมใช้งานที่ `http://localhost:8080`

### 4. Migrate และ Seed ฐานข้อมูล

```bash
npm run db:push        # push schema ไปยัง database
npx prisma db seed     # seed ข้อมูลเริ่มต้น (optional)
```

### 5. รัน Development Server

```bash
npm run dev
```

เปิด `http://localhost:3000`

---

## คำสั่งที่ใช้บ่อย

```bash
npm run dev          # รัน development server (Turbopack)
npm run build        # build สำหรับ production
npm run start        # รัน production server
npm run typecheck    # ตรวจสอบ TypeScript
npm run db:studio    # เปิด Prisma Studio
npm run db:generate  # สร้าง migration ใหม่
npm run db:migrate   # deploy migrations
```

---

## โครงสร้างโปรเจกต์

```
src/
├── app/
│   ├── api/           # API routes (NextAuth, tRPC)
│   ├── dashboard/     # หน้า dashboard ทั้งหมด
│   └── page.tsx       # หน้า login
├── components/        # Shared components (BottomNav, etc.)
├── server/
│   ├── api/routers/   # tRPC routers แต่ละ domain
│   ├── auth/          # NextAuth config
│   └── db.ts          # Prisma client
└── trpc/              # tRPC client setup
prisma/
├── schema.prisma      # Database schema
└── seed.ts            # Seed data
```

---

## สิทธิ์การใช้งาน (Role)

| Role | สิทธิ์ |
|------|-------|
| ADMIN | เข้าถึงทุกส่วน จัดการ settings |
| MANAGER | จัดการ orders, reports, master data |
| STAFF | สร้างและดู purchase orders / sale lots |
| VIEWER | ดูข้อมูลได้อย่างเดียว |
