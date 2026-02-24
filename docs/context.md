# 📋 Expense Tracker — PRD & Vibe Coding Prompt
### Stack: Vue 3 + Supabase + Deploy Vercel (1 project, gratis)

---

## BAGIAN 1: PRODUCT REQUIREMENTS DOCUMENT (PRD)

### 1.1 Project Overview

| Field | Detail |
|---|---|
| **Project Name** | Expense Tracker |
| **Frontend** | Vue 3 (Composition API) + Vite |
| **Backend/DB** | Supabase (PostgreSQL + Auth bawaan) |
| **Deploy** | Vercel (1 project, 1 repo) |
| **Target** | Mobile-first, responsive web app |
| **Auth** | Supabase Auth (email + password) |

> ✅ Tidak perlu backend terpisah. Supabase diakses langsung dari Vue via Supabase JS SDK.

---

### 1.2 User Stories

| ID | As a... | I want to... | So that... |
|---|---|---|---|
| US-01 | User | Login dengan email & password | Dataku aman dan terpisah per user |
| US-02 | User | Input item pengeluaran yang berulang tiap bulan (recurring) | Tidak perlu input ulang tiap bulan |
| US-03 | User | Input pengeluaran berdasarkan tanggal, bulan, dan tahun | Data tercatat dengan benar secara kronologis |
| US-04 | User | Melihat rekapitulasi pengeluaran per bulan | Tahu total pengeluaran dalam periode tertentu |
| US-05 | User | Melihat proyeksi pengeluaran tahunan | Bisa perencanaan keuangan ke depan |
| US-06 | User | Logout dari aplikasi | Keamanan akun terjaga |

---

### 1.3 Fitur Detail

#### 🔐 Feature 1: Authentication
- Pakai **Supabase Auth** bawaan (email + password)
- Login & Register page
- Session otomatis dikelola Supabase (persist di localStorage)
- Proteksi semua route kecuali `/login` dan `/register`
- Logout button di navbar

#### 📝 Feature 2: Recurring Items (Template Pengeluaran)
- CRUD untuk item recurring (nama, kategori, estimasi nominal)
- Contoh: Gaji pokok karyawan, Tunjangan transportasi, BPJS, dll.
- Item recurring bisa di-generate otomatis ke bulan tertentu

#### 💸 Feature 3: Input Pengeluaran
- Form input: Tanggal, Nama Item, Kategori, Nominal, Keterangan
- Bisa pilih dari recurring items atau input manual baru
- Edit & hapus entri yang sudah ada
- Filter tampilan per bulan/tahun

#### 📊 Feature 4: Rekapitulasi Pengeluaran
- Tampilan tabel rekap per bulan
- Kolom: No, Nama Item, Kategori, Nominal, Keterangan
- Total per kategori + Grand Total
- Print-friendly layout

#### 📈 Feature 5: Proyeksi Tahunan
- Berdasarkan rata-rata pengeluaran bulan-bulan sebelumnya
- Tampilkan per bulan (Jan–Des): Aktual vs Proyeksi
- Chart bar untuk visualisasi trend

---

### 1.4 Struktur Database Supabase

Jalankan SQL ini di **Supabase SQL Editor**:

```sql
-- Tabel recurring items (template pengeluaran berulang)
create table recurring_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  category text not null,
  estimated_amount numeric(15,2) default 0,
  description text,
  created_at timestamptz default now()
);

-- Tabel pengeluaran
create table expenses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  month int not null,
  year int not null,
  name text not null,
  category text not null,
  amount numeric(15,2) not null,
  description text,
  is_from_recurring boolean default false,
  recurring_id uuid references recurring_items(id) on delete set null,
  created_at timestamptz default now()
);

-- Row Level Security (RLS) — user hanya bisa akses datanya sendiri
alter table recurring_items enable row level security;
alter table expenses enable row level security;

create policy "Users can only access own recurring items"
  on recurring_items for all
  using (auth.uid() = user_id);

create policy "Users can only access own expenses"
  on expenses for all
  using (auth.uid() = user_id);
```

---

### 1.5 Struktur Folder Project

```
expense-tracker/
├── src/
│   ├── views/
│   │   ├── LoginView.vue
│   │   ├── RegisterView.vue
│   │   ├── DashboardView.vue
│   │   ├── ExpensesView.vue
│   │   ├── RecurringView.vue
│   │   └── ReportView.vue
│   ├── components/
│   │   ├── AppLayout.vue
│   │   ├── ExpenseForm.vue
│   │   ├── ExpenseTable.vue
│   │   ├── RecurringForm.vue
│   │   ├── MonthlyRecap.vue
│   │   └── YearlyProjection.vue
│   ├── stores/
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   └── recurring.js
│   ├── router/
│   │   └── index.js
│   ├── lib/
│   │   └── supabase.js       ← Supabase client
│   ├── composables/
│   │   └── useFormatting.js  ← Format Rupiah, tanggal, dll
│   └── App.vue
├── .env
├── vercel.json
└── package.json
```

---

### 1.6 Environment Variables

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

> Ambil dari: Supabase Dashboard → Project Settings → API

---

### 1.7 Kategori Pengeluaran (Default)

- Gaji Pokok
- Tunjangan
- BPJS
- Operasional
- Lembur
- Bonus
- Lainnya

---

---

## BAGIAN 2: VIBE CODING PROMPTS

---

### 🚀 PROMPT 0 — Project Bootstrap

```
Buatkan project frontend dengan nama "Expense Tracker" menggunakan stack berikut:
- Vue 3 dengan Composition API + Vite
- State Management: Pinia
- Routing: Vue Router 4
- UI / Styling: Tailwind CSS (mobile-first, responsive)
- Database & Auth: Supabase (via @supabase/supabase-js)
- Deploy target: Vercel (1 project, tidak ada backend terpisah)

Setup yang dibutuhkan:
1. Init project Vue 3 + Vite
2. Install dependencies: pinia, vue-router@4, @supabase/supabase-js, vue-toastification, chart.js, vue-chartjs
3. Setup Tailwind CSS
4. Buat file src/lib/supabase.js yang menginisialisasi Supabase client dari env variable VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY
5. Buat file .env.example dengan:
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
6. Buat vercel.json untuk handle Vue Router SPA (agar refresh page tidak 404):
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
7. Buat src/composables/useFormatting.js dengan fungsi:
   - formatRupiah(amount) → "Rp 5.000.000"
   - formatDate(dateStr) → "15 Januari 2024"
   - getMonthName(month) → "Januari"

Pastikan struktur folder rapi dan siap untuk pengembangan fitur selanjutnya.
```



### Schema

```
  -- Tabel recurring items
   create table recurring_items (
     id uuid default gen_random_uuid() primary key,
     user_id uuid references auth.users(id) on delete cascade not null,
     name text not null,
     category text not null,
     estimated_amount numeric(15,2) default 0,
     description text,
     created_at timestamptz default now()
   );

   -- Tabel pengeluaran
   create table expenses (
     id uuid default gen_random_uuid() primary key,
     user_id uuid references auth.users(id) on delete cascade not null,
     date date not null,
     month int not null,
     year int not null,
     name text not null,
     category text not null,
     amount numeric(15,2) not null,
     description text,
     is_from_recurring boolean default false,
     recurring_id uuid references recurring_items(id) on delete set null,
     created_at timestamptz default now()
   );

   -- Aktifkan Row Level Security
   alter table recurring_items enable row level security;
   alter table expenses enable row level security;

   create policy "Users access own recurring items"
     on recurring_items for all using (auth.uid() = user_id);

   create policy "Users access own expenses"
     on expenses for all using (auth.uid() = user_id);
```



1.5 Struktur Folder Project
expense-tracker/
├── src/
│   ├── views/
│   │   ├── LoginView.vue
│   │   ├── RegisterView.vue
│   │   ├── DashboardView.vue
│   │   ├── ExpensesView.vue
│   │   ├── RecurringView.vue
│   │   └── ReportView.vue
│   ├── components/
│   │   ├── AppLayout.vue
│   │   ├── ExpenseForm.vue
│   │   ├── ExpenseTable.vue
│   │   ├── RecurringForm.vue
│   │   ├── MonthlyRecap.vue
│   │   └── YearlyProjection.vue
│   ├── stores/
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   └── recurring.js
│   ├── router/
│   │   └── index.js
│   ├── lib/
│   │   └── supabase.js       ← Supabase client
│   ├── composables/
│   │   └── useFormatting.js  ← Format Rupiah, tanggal, dll
│   └── App.vue
├── .env
├── vercel.json
└── package.json


1.6 Environment Variables
envVITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

Ambil dari: Supabase Dashboard → Project Settings → API


1.7 Kategori Pengeluaran (Default)

  'Gaji Pokok',
  'Tabungan',
  'Tunjangan',
  'THR',
  'BPJS',
  'Operasional',
  'Lembur',
  'Bonus',
  'Service Kendaraan',
  'Cicilan Bank',
  'Cicilan Kartu Kredit',
  'Cicilan KPR',
  'Cicilan Paylater',
  'Cicilan Lainnya',
  'Investasi',
  'Asuransi',
  'Pendidikan',
  'Kesehatan',
  'Transportasi',
  'Gadai',
  'Internet',
  'Pulsa',
  'Token Listrik',
  'Amal Sodakoh',
  'PAM',
  'Sampah',
  'Pajak',
  'Zakat',
  'Lainnya'