# RheumHub — Clinical Workstation for Rheumatologists

เว็บแอปสำหรับแพทย์รูมาโตโลยี (ไม่ต้องติดตั้ง Node.js หรือแพ็กเกจเสริม — ใช้เพียง Python 3 standard library)

## ฟังก์ชันหลัก
1. **Diagnostic & Classification Criteria (19 ชุด)** — คำนวณคะแนนสด บังคับ Entry gate, Sufficiency rule, Domain mutual exclusivity และ Exclusion criteria พร้อมปุ่มคัดลอกสรุปสำหรับ EMR:
   - RA (2010), SLE (2019), axSpA (2009 ASAS), **AS (Modified New York 1984)**, PsA (2006 CASPAR), Gout (2015), SSc (2013), IIM/Myositis (2017 — logistic regression probability), Primary Sjögren's (2016), APS (2023), GPA/MPA/EGPA (2022), GCA (2022), Takayasu (2022), **Behçet's (ICBD 2014)**, PMR (2012), AOSD (Yamaguchi), Fibromyalgia (2016).
   - **เพิ่มเกณฑ์ใหม่ในอนาคตได้เอง (Criteria Builder + Import/Export JSON):** กด **"+ เพิ่มเกณฑ์ใหม่"** ในหน้าเกณฑ์ หรือ **"คัดลอกเป็นแม่แบบ"** จากเกณฑ์เดิมเพื่อสร้างเวอร์ชันใหม่ได้ทันที รองรับ Entry gate, Sufficiency criterion, Exclusions, Radio/Checkbox domains, คะแนนติดลบ, Clinical pearl และ Reference (บันทึกในเบราว์เซอร์ หรือ Export/วาง JSON ใน `data/custom_criteria.json` บน GitHub เพื่อให้ทุกคนใช้งานถาวร)
2. **Rheumatology Calculators (22 เครื่องมือ)** — แบ่งตามหมวด:
   - *Disease Activity:* DAS28-ESR/CRP (พร้อมแผนผัง 28 ข้อแบบคลิกได้), CDAI/SDAI + Boolean 2.0 Remission, BASDAI, ASDAS-CRP/ESR (รองรับกฎ CRP <2→2), DAPSA, **PASDAS (GRAPPA/GRACE)**, SLEDAI-2K (ครบ 24 รายการ), **SELENA-SLEDAI / SLEDAI-2K Flare Index (SFI)**, **BILAG-2004 (9 ระบบ A–E)**, BVAS v3 (system ceiling), ESSDAI (12 domains).
   - *Severity & Function:* mRSS (17 ตำแหน่ง), HAQ-DI (ปรับ assistive device อัตโนมัติ), PASI, **Five-Factor Score (FFS 2009)**, **HScore (Reactive HLH/MAS — Fardet 2014)**, CKD-EPI 2021 eGFR & Gout SUA Target.
   - *Organ Damage:* SLICC/ACR Damage Index (SDI), VDI.
   - *Clinical Tools:* Glucocorticoid Equivalent Converter (+ cumulative dose & prophylaxis alerts), SLE LLDAS & DORIS Remission Check, **PsA MDA & VLDA**.
3. **Daily Rheumatology Updates & Morning Auto-Sync** — สรุปย่อจาก Guidelines, Clinical Trials, Reviews และ Abstracts พร้อมลิงก์ตรงไป PubMed / DOI:
   - เปิดมาจะแสดง **Curated Verified Guidelines & Landmarks (2023–2026)** ทันที
   - กด **"ดึงอัปเดตล่าสุด"** เพื่อซิงค์บทความใหม่แบบ live ผ่าน `/api/updates` (PubMed E-utilities + Europe PMC, cache 6 ชั่วโมงใน `.cache/`)
   - **ตั้งดึงอัปเดตอัตโนมัติทุกเช้า (ค่าเริ่มต้น 07:00 น.):** แก้ไขเวลาได้ตรงหน้า "อัปเดตความรู้ใหม่" ในเว็บ หรือลงทะเบียน **Windows Task Scheduler** เพื่อให้ดึงข้อมูลอัตโนมัติแม้ปิดเซิร์ฟเวอร์ไว้:
     ```powershell
     powershell -ExecutionPolicy Bypass -File .\setup_morning_sync.ps1 -Time "07:00"
     ```
     (ยกเลิกงานด้วย `.\setup_morning_sync.ps1 -Remove`)

## วิธีเปิดใช้งาน
- ดับเบิลคลิก `start.bat` หรือรันคำสั่ง:
  ```powershell
  python server.py
  ```
- เปิดเบราว์เซอร์ไปที่ `http://localhost:8765`
- คีย์ลัด: `Ctrl + K` เพื่อเปิด Quick Search จากหน้าใดก็ได้
- **ติดตั้งเป็นแอป (PWA / Offline-Ready):** รองรับ `manifest.webmanifest` + Service Worker (`sw.js`) + ไอคอนครบทุกแพลตฟอร์ม
  - **Android / Chrome / Edge (Windows & macOS):** กดปุ่ม **"ติดตั้งแอป"** บนแถบด้านบน หรือไอคอน Install ในแถบที่อยู่เบราว์เซอร์
  - **iPhone / iPad (Safari):** กดปุ่ม **"ติดตั้งแอป"** หรือเมนู **Share → Add to Home Screen**
  - ใช้งาน **19 เกณฑ์วินิจฉัย + 22 เครื่องคำนวณ + บทความที่แคชไว้** ได้แม้ไม่มีอินเทอร์เน็ต (รองรับทั้งบน GitHub Pages subpath และ `localhost`)

## Deploy แบบ Static Hosting (แนะนำ)
โปรเจกต์นี้พร้อมขึ้น Static Hosting ได้ทันทีโดยไม่ต้อง build และ **ไม่มี 404 จาก `/api/*`** บนโดเมน static (`github.io`, `netlify.app`, `pages.dev`, `web.app`, `firebaseapp.com`, `vercel.app`):

### 1) GitHub Pages + อัปเดตอัตโนมัติทุกเช้า 07:00 น. (ฟรี)
1. สร้าง repository ใหม่บน GitHub แล้วดันโค้ดขึ้น branch `main`:
   ```powershell
   git init
   git add .
   git commit -m "Initial RheumHub static app"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
2. ไปที่ **Settings → Pages → Build and deployment**:
   - Source: `Deploy from a branch`
   - Branch: `main`, Folder: `/ (root)` → กด **Save**
3. ไปที่ **Settings → Actions → General → Workflow permissions**:
   - เลือก **Read and write permissions** → กด **Save**
4. ไฟล์ [.github/workflows/daily-updates.yml](.github/workflows/daily-updates.yml) จะดึงงานวิจัยใหม่จาก PubMed / Europe PMC อัตโนมัติทุกเช้า **07:00 น. (เวลาไทย)** มาบันทึกที่ `data/daily_feed.json` (สามารถกด **Run workflow** ทดลองรันครั้งแรกได้ทันทีในแท็บ Actions)

### 2) Netlify / Cloudflare Pages
- มีไฟล์ `netlify.toml` และ `_headers` พร้อมแล้ว
- เชื่อม GitHub repo หรือลากโฟลเดอร์ขึ้นได้เลย (*Build command:* ว่าง, *Publish directory:* `.`)

### 3) Firebase Hosting
- มีไฟล์ `firebase.json` พร้อมแล้ว (exclude สคริปต์ Python/Windows อัตโนมัติ)
- รัน `firebase init hosting` (เลือกใช้ `firebase.json` เดิม ไม่ทับ) แล้ว `firebase deploy --only hosting`

> ในโหมด Static เมื่อเปิดเว็บหลังเวลาที่ตั้งไว้ ระบบจะเช็กและดึงอัปเดตล่าสุดจาก **Europe PMC REST API** ตรงจากเบราว์เซอร์ได้ด้วย (เก็บการตั้งค่าใน `localStorage`)

## หมายเหตุทางการแพทย์
เครื่องมือนี้ออกแบบเพื่อสนับสนุนการอ้างอิงและการตัดสินใจทางคลินิกของแพทย์เท่านั้น เกณฑ์จำแนกโรค (classification criteria) มีวัตถุประสงค์หลักสำหรับงานวิจัย และไม่ควรใช้แทนวิจารณญาณทางคลินิกของแพทย์
