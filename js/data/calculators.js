// Validated Rheumatology Clinical Calculators
// Covers Disease Activity, Severity & Function, Organ Damage, and Bedside Utility

export const CALC_CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'activity', label: 'Disease Activity' },
  { id: 'severity', label: 'Severity & Function' },
  { id: 'damage', label: 'Organ Damage' },
  { id: 'utility', label: 'Clinical Tools' },
];

export const CALCULATOR_LIST = [
  {
    id: 'das28',
    title: 'DAS28-ESR & DAS28-CRP',
    disease: 'RA',
    category: 'activity',
    kind: 'form',
    summary: 'คะแนนกิจกรรมโรคข้ออักเสบรูมาตอยด์ พร้อมตัวช่วยกดเลือกข้อ 28 ข้อแบบ Interactive และสลับหน่วย CRP อัตโนมัติ',
    badge: 'Most Used',
    hasJointMap: true,
    reference: 'Prevoo ML et al. Arthritis Rheum 1995; Wells G et al. Ann Rheum Dis 2009'
  },
  {
    id: 'cdai-sdai',
    title: 'CDAI, SDAI & Boolean 2.0 Remission',
    disease: 'RA',
    category: 'activity',
    kind: 'form',
    summary: 'คำนวณ CDAI (ไม่ต้องใช้ผลเลือด), SDAI และตรวจสอบ ACR/EULAR Boolean 2.0 Remission พร้อมกัน',
    badge: 'T2T Standard',
    hasJointMap: true,
    reference: 'Aletaha D et al. Arthritis Res Ther 2005; Studenic P et al. Ann Rheum Dis 2023'
  },
  {
    id: 'basdai',
    title: 'BASDAI',
    disease: 'axSpA / AS',
    category: 'activity',
    kind: 'form',
    summary: 'Bath Ankylosing Spondylitis Disease Activity Index (6 ข้อ VAS 0–10)',
    reference: 'Garrett S et al. J Rheumatol 1994'
  },
  {
    id: 'asdas',
    title: 'ASDAS-CRP & ASDAS-ESR',
    disease: 'axSpA / AS',
    category: 'activity',
    kind: 'form',
    summary: 'Ankylosing Spondylitis Disease Activity Score ตามเกณฑ์ ASAS (รองรับกฎ CRP <2→2 mg/L)',
    badge: 'Preferred axSpA',
    reference: 'Lukas C et al. Ann Rheum Dis 2009; Machado P et al. Ann Rheum Dis 2018'
  },
  {
    id: 'dapsa',
    title: 'DAPSA',
    disease: 'PsA',
    category: 'activity',
    kind: 'form',
    summary: 'Disease Activity Index for Psoriatic Arthritis (TJC68, SJC66, Pain, PtGA, CRP)',
    reference: 'Schoels MM et al. Ann Rheum Dis 2016'
  },
  {
    id: 'sledai-2k',
    title: 'SLEDAI-2K (Full 24 Descriptors)',
    disease: 'SLE',
    category: 'activity',
    kind: 'checklist',
    summary: 'ประเมินความรุนแรงของโรค SLE ครบทั้ง 24 รายการ (คะแนน 0–105, window 10 วัน)',
    badge: '24 Items',
    reference: 'Gladman DD et al. J Rheumatol 2002'
  },
  {
    id: 'bvas-v3',
    title: 'BVAS v3 (Key Organ Domains)',
    disease: 'AAV / Vasculitis',
    category: 'activity',
    kind: 'checklist',
    summary: 'Birmingham Vasculitis Activity Score v3 (9 ระบบอวัยวะ, แยก New/Worse และ Persistent ceiling)',
    reference: 'Mukhtyar C et al. Ann Rheum Dis 2009'
  },
  {
    id: 'essdai',
    title: 'ESSDAI',
    disease: "Sjögren's",
    category: 'activity',
    kind: 'select-domains',
    summary: "EULAR Sjögren's Syndrome Disease Activity Index ครบทั้ง 12 domains",
    reference: 'Seror R et al. Ann Rheum Dis 2010'
  },
  {
    id: 'mrss',
    title: 'mRSS (Modified Rodnan Skin Score)',
    disease: 'SSc',
    category: 'severity',
    kind: 'mrss',
    summary: 'ประเมินความหนาของผิวหนัง 17 ตำแหน่ง (0–3 ต่อตำแหน่ง, รวม 0–51)',
    reference: 'Clements PJ et al. J Rheumatol 1995'
  },
  {
    id: 'haq-di',
    title: 'HAQ-DI (Disability Index)',
    disease: 'RA / PsA / SSc',
    category: 'severity',
    kind: 'haq',
    summary: 'ประเมินความสามารถในการทำกิจวัตรประจำวัน 8 หมวด พร้อมกฎปรับคะแนนอุปกรณ์ช่วย',
    reference: 'Fries JF et al. Arthritis Rheum 1980'
  },
  {
    id: 'pasi',
    title: 'PASI (Psoriasis Area & Severity)',
    disease: 'PsA / Psoriasis',
    category: 'severity',
    kind: 'pasi',
    summary: 'คะแนนความรุนแรงและพื้นที่ผื่นสะเก็ดเงิน 4 ส่วนของร่างกาย (0–72)',
    reference: 'Fredriksson T, Pettersson U. Dermatologica 1978'
  },
  {
    id: 'egfr-gout',
    title: 'CKD-EPI 2021 eGFR & Gout SUA Guide',
    disease: 'Gout / DMARDs',
    category: 'severity',
    kind: 'form',
    summary: 'คำนวณ eGFR (race-free 2021) พร้อมคำแนะนำขนาด Allopurinol/Colchicine และเป้าหมาย SUA',
    reference: 'Inker LA et al. N Engl J Med 2021; ACR Gout Guideline 2020'
  },
  {
    id: 'sdi',
    title: 'SLICC/ACR Damage Index (SDI)',
    disease: 'SLE',
    category: 'damage',
    kind: 'checklist',
    summary: 'ประเมินความเสียหายถาวรของอวัยวะ (≥6 เดือน) ครบทั้ง 12 ระบบใน SLE (Max 47)',
    badge: 'Damage',
    reference: 'Gladman D et al. Arthritis Rheum 1996'
  },
  {
    id: 'vdi',
    title: 'VDI (Vasculitis Damage Index)',
    disease: 'Vasculitis',
    category: 'damage',
    kind: 'checklist',
    summary: 'ประเมินความเสียหายถาวร (≥3 เดือน) 11 หมวดในผู้ป่วย systemic vasculitis',
    badge: 'Damage',
    reference: 'Exley AR et al. Arthritis Rheum 1997'
  },
  {
    id: 'steroid-conv',
    title: 'Glucocorticoid Equivalent Converter',
    disease: 'All Rheumatic',
    category: 'utility',
    kind: 'form',
    summary: 'แปลงขนาดสเตียรอยด์ 8 ชนิด + คำนวณ cumulative dose และแจ้งเตือน prophylaxis',
    badge: 'Practical',
    reference: 'Standard clinical potency tables'
  },
  {
    id: 'sle-lldas',
    title: 'SLE LLDAS & DORIS Remission Check',
    disease: 'SLE',
    category: 'utility',
    kind: 'checklist',
    summary: 'ตรวจสอบเป้าหมายการรักษา Lupus Low Disease Activity State และ DORIS Remission ข้างเตียง',
    badge: 'T2T SLE',
    reference: 'Franklyn K et al. Ann Rheum Dis 2016; van Vollenhoven RF et al. Lupus Sci Med 2021'
  },
  {
    id: 'sle-sfi',
    title: 'SELENA-SLEDAI / SLEDAI-2K Flare Index (SFI)',
    disease: 'SLE',
    category: 'activity',
    kind: 'form',
    summary: 'จำแนกการกำเริบของ SLE: No Flare vs Mild/Moderate Flare vs Severe Flare (รวม ΔSLEDAI, PGA, steroid & organ flare)',
    badge: 'Flare Index',
    reference: 'Buyon JP et al. Ann Intern Med 2005; Petri M et al. N Engl J Med 2005'
  },
  {
    id: 'bilag-2004',
    title: 'BILAG-2004 Index (9 Organ Systems)',
    disease: 'SLE',
    category: 'activity',
    kind: 'select-domains',
    summary: 'ประเมินกิจกรรมโรค SLE แยกตาม 9 ระบบอวัยวะ (เกรด A–E, คะแนน A=12 / B=8 / C=1 / D,E=0, Max 108) พร้อมนิยาม flare',
    badge: 'Organ-Based',
    reference: 'Isenberg DA et al. Rheumatology 2005; Yee CS et al. Arthritis Rheum 2010'
  },
  {
    id: 'pasdas',
    title: 'PASDAS (GRAPPA / GRACE Composite)',
    disease: 'PsA',
    category: 'activity',
    kind: 'form',
    summary: 'Psoriatic Arthritis Disease Activity Score แบบองค์รวม (PtGA, PhGA, SF-36 PCS, SJC66, TJC68, LEI, Dactylitis, CRP)',
    badge: 'GRACE/GRAPPA',
    reference: 'Helliwell PS et al. Ann Rheum Dis 2013 & 2014'
  },
  {
    id: 'psa-mda',
    title: 'PsA MDA & VLDA (Minimal Disease Activity)',
    disease: 'PsA',
    category: 'utility',
    kind: 'form',
    summary: 'ตรวจสอบเกณฑ์ Treat-to-Target ของ PsA: MDA (≥5/7 ข้อ) และ VLDA (7/7 ข้อ)',
    badge: 'T2T PsA',
    reference: 'Coates LC et al. Ann Rheum Dis 2010 & 2018'
  },
  {
    id: 'ffs-2009',
    title: 'Five-Factor Score (FFS 2009)',
    disease: 'Vasculitis',
    category: 'severity',
    kind: 'checklist',
    summary: 'ประเมินพยากรณ์โรค 5 ปีใน PAN, MPA, EGPA และ GPA เพื่อประกอบการตัดสินใจเพิ่ม cyclophosphamide/rituximab',
    badge: 'Prognosis',
    reference: 'Guillevin L et al. Medicine (Baltimore) 2011;90(1):19–27'
  },
  {
    id: 'hscore',
    title: 'HScore (Reactive HLH / MAS)',
    disease: 'MAS / Still / SLE',
    category: 'severity',
    kind: 'form',
    summary: 'คำนวณความเสี่ยง Macrophage Activation Syndrome / Reactive HLH (9 ตัวแปร + ความน่าจะเป็นตามตาราง Fardet 2014)',
    badge: 'Emergency',
    reference: 'Fardet L et al. Arthritis Rheumatol 2014;66(9):2613–2620'
  },
];

// 28-Joint Map structure
export const JOINTS_28 = [
  { group: 'Shoulders & Elbows', items: ['Shoulder L', 'Shoulder R', 'Elbow L', 'Elbow R', 'Wrist L', 'Wrist R', 'Knee L', 'Knee R'] },
  { group: 'MCP Joints (L/R)', items: ['MCP 1 L', 'MCP 2 L', 'MCP 3 L', 'MCP 4 L', 'MCP 5 L', 'MCP 1 R', 'MCP 2 R', 'MCP 3 R', 'MCP 4 R', 'MCP 5 R'] },
  { group: 'PIP Joints (L/R)', items: ['PIP 1 L', 'PIP 2 L', 'PIP 3 L', 'PIP 4 L', 'PIP 5 L', 'PIP 1 R', 'PIP 2 R', 'PIP 3 R', 'PIP 4 R', 'PIP 5 R'] },
];

// SLEDAI-2K Full 24 descriptors
export const SLEDAI_ITEMS = [
  { id: 'seiz', label: 'Seizure', desc: 'Recent onset; exclude metabolic, infectious, or drug cause', weight: 8 },
  { id: 'psy', label: 'Psychosis', desc: 'Altered ability to function due to severe disturbance in reality perception', weight: 8 },
  { id: 'obs', label: 'Organic brain syndrome', desc: 'Altered mental function with impaired orientation, memory, or intellect', weight: 8 },
  { id: 'vis', label: 'Visual disturbance', desc: 'Retinal changes of SLE (cytoid bodies, hemorrhages, exudates, optic neuritis)', weight: 8 },
  { id: 'cn', label: 'Cranial nerve disorder', desc: 'New onset sensory or motor neuropathy involving cranial nerves', weight: 8 },
  { id: 'ha', label: 'Lupus headache', desc: 'Severe, persistent headache (unresponsive to narcotic analgesia)', weight: 8 },
  { id: 'cva', label: 'CVA (Stroke)', desc: 'New onset cerebrovascular accident (exclude atherosclerosis)', weight: 8 },
  { id: 'vasc', label: 'Vasculitis', desc: 'Ulceration, gangrene, tender finger nodules, periungual infarction, splinter hemorrhages', weight: 8 },
  { id: 'arth', label: 'Arthritis', desc: '≥2 joints with pain and signs of inflammation (tenderness, swelling, effusion)', weight: 4 },
  { id: 'myo', label: 'Myositis', desc: 'Proximal muscle aching/weakness with elevated CK/aldolase or EMG/biopsy', weight: 4 },
  { id: 'casts', label: 'Urinary casts', desc: 'Heme-granular or red blood cell casts', weight: 4 },
  { id: 'hem', label: 'Hematuria', desc: '>5 RBC/HPF (exclude stone, infection, menses)', weight: 4 },
  { id: 'prot', label: 'Proteinuria', desc: '>0.5 g/24h (new onset or recent increase >0.5 g/24h)', weight: 4 },
  { id: 'pyu', label: 'Pyuria', desc: '>5 WBC/HPF (exclude infection)', weight: 4 },
  { id: 'rash', label: 'Rash', desc: 'Inflammatory type rash (new or ongoing)', weight: 2 },
  { id: 'alo', label: 'Alopecia', desc: 'Abnormal, patchy or diffuse hair loss (new or ongoing)', weight: 2 },
  { id: 'muc', label: 'Mucosal ulcers', desc: 'Oral or nasal ulcerations (new or ongoing)', weight: 2 },
  { id: 'pleu', label: 'Pleurisy', desc: 'Pleuritic chest pain with pleural rub, effusion, or pleural thickening', weight: 2 },
  { id: 'peri', label: 'Pericarditis', desc: 'Pericardial pain with ≥1 of rub, effusion, ECG/echo confirmation', weight: 2 },
  { id: 'comp', label: 'Low complement', desc: 'Decrease in CH50, C3, or C4 below lower limit of normal', weight: 2 },
  { id: 'dsdna', label: 'Increased DNA binding', desc: 'Anti-dsDNA above normal range for lab', weight: 2 },
  { id: 'fev', label: 'Fever', desc: '>38°C (exclude infectious cause)', weight: 1 },
  { id: 'plt', label: 'Thrombocytopenia', desc: '<100,000 platelets/mm³ (exclude drug cause)', weight: 1 },
  { id: 'wbc', label: 'Leukopenia', desc: '<3,000 WBC/mm³ (exclude drug cause)', weight: 1 },
];

// BVAS v3 Simplified Key Domains (9 organ systems, ceiling enforced)
export const BVAS_SYSTEMS = [
  { id: 'gen', title: '1. General (Max N/W: 3)', maxNW: 3, items: [
    { id: 'bg1', label: 'Myalgia', nw: 1 }, { id: 'bg2', label: 'Arthralgia / arthritis', nw: 1 },
    { id: 'bg3', label: 'Fever ≥38°C', nw: 2 }, { id: 'bg4', label: 'Weight loss ≥2 kg', nw: 2 },
  ]},
  { id: 'cut', title: '2. Cutaneous (Max N/W: 6)', maxNW: 6, items: [
    { id: 'bc1', label: 'Infarct', nw: 2 }, { id: 'bc2', label: 'Purpura', nw: 2 },
    { id: 'bc3', label: 'Ulcer', nw: 4 }, { id: 'bc4', label: 'Gangrene', nw: 6 },
    { id: 'bc5', label: 'Other skin vasculitis', nw: 2 },
  ]},
  { id: 'muc', title: '3. Mucous Membranes / Eyes (Max N/W: 6)', maxNW: 6, items: [
    { id: 'bm1', label: 'Mouth ulcers', nw: 2 }, { id: 'bm2', label: 'Genital ulcers', nw: 1 },
    { id: 'bm3', label: 'Significant proptosis / scleritis', nw: 4 }, { id: 'bm4', label: 'Conjunctivitis / episcleritis', nw: 1 },
    { id: 'bm5', label: 'Blurred vision / sudden visual loss', nw: 6 }, { id: 'bm6', label: 'Uveitis / retinal changes', nw: 6 },
  ]},
  { id: 'ent', title: '4. ENT (Max N/W: 6)', maxNW: 6, items: [
    { id: 'be1', label: 'Bloody nasal discharge / crusts / ulcers', nw: 4 }, { id: 'be2', label: 'Sinus involvement', nw: 2 },
    { id: 'be3', label: 'Subglottic stenosis', nw: 2 }, { id: 'be4', label: 'Conductive hearing loss', nw: 3 },
    { id: 'be5', label: 'Sensorineural hearing loss', nw: 6 },
  ]},
  { id: 'ch', title: '5. Chest (Max N/W: 6)', maxNW: 6, items: [
    { id: 'bh1', label: 'Wheeze', nw: 2 }, { id: 'bh2', label: 'Nodules or cavities', nw: 3 },
    { id: 'bh3', label: 'Pleural effusion / pleurisy', nw: 4 }, { id: 'bh4', label: 'Infiltrate', nw: 4 },
    { id: 'bh5', label: 'Endobronchial involvement', nw: 4 }, { id: 'bh6', label: 'Massive hemoptysis / alveolar hemorrhage', nw: 6 },
    { id: 'bh7', label: 'Respiratory failure', nw: 6 },
  ]},
  { id: 'cv', title: '6. Cardiovascular (Max N/W: 6)', maxNW: 6, items: [
    { id: 'bv1', label: 'Loss of pulses', nw: 4 }, { id: 'bv2', label: 'Valvular heart disease', nw: 4 },
    { id: 'bv3', label: 'Pericarditis', nw: 4 }, { id: 'bv4', label: 'Ischemic cardiac pain / cardiomyopathy', nw: 6 },
    { id: 'bv5', label: 'Congestive cardiac failure', nw: 6 },
  ]},
  { id: 'abd', title: '7. Abdominal (Max N/W: 9)', maxNW: 9, items: [
    { id: 'ba1', label: 'Peritonitis', nw: 9 }, { id: 'ba2', label: 'Bloody diarrhea', nw: 9 },
    { id: 'ba3', label: 'Ischemic abdominal pain', nw: 6 },
  ]},
  { id: 'ren', title: '8. Renal (Max N/W: 12)', maxNW: 12, items: [
    { id: 'br1', label: 'Hypertension', nw: 4 }, { id: 'br2', label: 'Proteinuria >1+ (>0.2 g/24h)', nw: 4 },
    { id: 'br3', label: 'Hematuria ≥10 RBC/HPF', nw: 6 }, { id: 'br4', label: 'Cr 1.4–2.8 mg/dL (125–249 µmol/L)', nw: 4 },
    { id: 'br5', label: 'Cr 2.8–5.6 mg/dL (250–499 µmol/L)', nw: 6 }, { id: 'br6', label: 'Cr >5.6 mg/dL (>499 µmol/L)', nw: 8 },
    { id: 'br7', label: 'Rise in Cr >30% or fall in CrCl >25%', nw: 6 },
  ]},
  { id: 'ns', title: '9. Nervous System (Max N/W: 9)', maxNW: 9, items: [
    { id: 'bn1', label: 'Headache', nw: 1 }, { id: 'bn2', label: 'Meningitis', nw: 3 },
    { id: 'bn3', label: 'Organic confusion', nw: 3 }, { id: 'bn4', label: 'Seizures (non-HTN)', nw: 9 },
    { id: 'bn5', label: 'CVA / stroke', nw: 9 }, { id: 'bn6', label: 'Cord lesion', nw: 9 },
    { id: 'bn7', label: 'Cranial nerve palsy', nw: 6 }, { id: 'bn8', label: 'Sensory peripheral neuropathy', nw: 6 },
    { id: 'bn9', label: 'Mononeuritis multiplex', nw: 9 },
  ]},
];

// ESSDAI 12 Domains
export const ESSDAI_DOMAINS = [
  { id: 'const', title: 'Constitutional', weight: 3, levels: ['None (0)', 'Low: mild/intermittent fever 37.5–38.5°C, night sweats, weight loss 5–10% (3)', 'Moderate: severe fever >38.5°C, night sweats, weight loss >10% (6)'] },
  { id: 'lymph', title: 'Lymphadenopathy', weight: 4, levels: ['None (0)', 'Low: LN ≥1 cm (inguinal ≥2 cm) (4)', 'Moderate: LN ≥2 cm (inguinal ≥3 cm) or splenomegaly (8)', 'High: Current B-cell proliferative disorder (12)'] },
  { id: 'gland', title: 'Glandular', weight: 2, levels: ['None (0)', 'Low: small glandular swelling (parotid ≤3 cm) (2)', 'Moderate: major swelling (parotid >3 cm) (4)'] },
  { id: 'art', title: 'Articular', weight: 2, levels: ['None (0)', 'Low: arthralgia + MS >30m (2)', 'Moderate: 1–5 synovitis (4)', 'High: >5 synovitis (6)'] },
  { id: 'cut', title: 'Cutaneous', weight: 3, levels: ['None (0)', 'Low: erythema multiforme (3)', 'Moderate: limited cutaneous vasculitis / purpura / urticarial vasculitis (6)', 'High: diffuse vasculitis / skin ulcers (9)'] },
  { id: 'pulm', title: 'Pulmonary', weight: 5, levels: ['None (0)', 'Low: persistent cough / bronchial (5)', 'Moderate: active ILD (HRCT) / PFT 70>DLCO≥40% or 80>FVC≥60% (10)', 'High: severe active ILD / DLCO<40% or FVC<60% / NYHA III-IV (15)'] },
  { id: 'ren', title: 'Renal', weight: 5, levels: ['None (0)', 'Low: tubular acidosis (no RF) / proteinuria 0.5–1 g/d (5)', 'Moderate: RTA w/ RF / proteinuria 1–1.5 g/d / GN (10)', 'High: proteinuria >1.5 g/d / rapidly progressive GN / GFR <60 (15)'] },
  { id: 'musc', title: 'Muscular', weight: 6, levels: ['None (0)', 'Low: mild active myositis (EMG/bx), no weakness, CK≤2×ULN (6)', 'Moderate: moderate myositis w/ weakness or CK 2–4×ULN (12)', 'High: severe myositis w/ weakness or CK>4×ULN (18)'] },
  { id: 'pns', title: 'PNS', weight: 5, levels: ['None (0)', 'Low: pure sensory axonal / trigeminal neuralgia (5)', 'Moderate: sensorimotor axonal / CIDP / cranial nerve (10)', 'High: severe motor deficit / mononeuritis multiplex / ataxia (15)'] },
  { id: 'cns', title: 'CNS', weight: 5, levels: ['None (0)', 'Moderate: cranial nerve CNS / optic neuritis / MS-like (10)', 'High: cerebral vasculitis / encephalitis / transverse myelitis (15)'] },
  { id: 'hem', title: 'Hematological', weight: 2, levels: ['None (0)', 'Low: plt 100–150k / Hb 10–12 / neut 1–1.5k / lymph 0.5–1k (2)', 'Moderate: plt 50–100k / Hb 8–10 / neut 0.5–1k / lymph <0.5k (4)', 'High: plt <50k / Hb <8 / neut <0.5k (6)'] },
  { id: 'bio', title: 'Biological', weight: 1, levels: ['None (0)', 'Low: clonal component / hypocomplementemia (1)', 'Moderate: cryoglobulinemia / hypergammaglobulinemia >20 g/L / IgG >20 g/L / recent onset hypogammaglobulinemia <5 g/L (2)'] },
];

// mRSS 17 body sites
export const MRSS_SITES = [
  'Face (ใบหน้า)', 'Anterior chest (หน้าอก)', 'Abdomen (หน้าท้อง)',
  'Upper arm — Right', 'Upper arm — Left',
  'Forearm — Right', 'Forearm — Left',
  'Hand (dorsum) — Right', 'Hand (dorsum) — Left',
  'Fingers — Right', 'Fingers — Left',
  'Thigh — Right', 'Thigh — Left',
  'Lower leg — Right', 'Lower leg — Left',
  'Foot (dorsum) — Right', 'Foot (dorsum) — Left',
];

// HAQ-DI 8 categories
export const HAQ_CATEGORIES = [
  { id: 'dress', label: '1. Dressing & Grooming (แต่งตัว)', items: ['Dress yourself (incl. shoelaces/buttons)', 'Shampoo your hair'] },
  { id: 'arise', label: '2. Arising (ลุกนั่ง)', items: ['Stand up from a straight chair', 'Get in and out of bed'] },
  { id: 'eat', label: '3. Eating (รับประทานอาหาร)', items: ['Cut your meat', 'Lift a full cup/glass to mouth', 'Open a new milk carton'] },
  { id: 'walk', label: '4. Walking (เดิน)', items: ['Walk outdoors on flat ground', 'Climb up 5 steps'] },
  { id: 'hyg', label: '5. Hygiene (สุขอนามัย)', items: ['Wash and dry your body', 'Take a tub bath', 'Get on and off the toilet'] },
  { id: 'reach', label: '6. Reach (เอื้อมหยิบ)', items: ['Reach and get down a 5-lb object overhead', 'Bend down to pick up clothing'] },
  { id: 'grip', label: '7. Grip (กำ/จับ)', items: ['Open car doors', 'Open jars previously opened', 'Turn faucets on and off'] },
  { id: 'act', label: '8. Usual Activities (กิจกรรมทั่วไป)', items: ['Run errands and shop', 'Get in and out of a car', 'Do chores (vacuuming / yardwork)'] },
];

// SLICC/ACR Damage Index (SDI) — 12 organ systems (irreversible ≥6 months)
export const SDI_SYSTEMS = [
  { title: 'Ocular', items: [
    { id: 'sd_cat', label: 'Any cataract ever', weight: 1 },
    { id: 'sd_ret', label: 'Retinal change or optic atrophy', weight: 1 },
  ]},
  { title: 'Neuropsychiatric', items: [
    { id: 'sd_cog', label: 'Cognitive impairment or major psychosis', weight: 1 },
    { id: 'sd_sz', label: 'Seizures requiring therapy for 6 months', weight: 1 },
    { id: 'sd_cva1', label: 'Cerebrovascular accident (ever) — 1st event', weight: 1 },
    { id: 'sd_cva2', label: 'Cerebrovascular accident — >1 event', weight: 1 },
    { id: 'sd_cn', label: 'Cranial or peripheral neuropathy (excl. optic)', weight: 1 },
    { id: 'sd_tm', label: 'Transverse myelitis', weight: 1 },
  ]},
  { title: 'Renal', items: [
    { id: 'sd_gfr', label: 'Estimated or measured GFR <50%', weight: 1 },
    { id: 'sd_pr', label: 'Proteinuria ≥3.5 g/24h', weight: 1 },
    { id: 'sd_esrd', label: 'End-stage renal disease (score 3 regardless of dialysis/transplant)', weight: 3 },
  ]},
  { title: 'Pulmonary', items: [
    { id: 'sd_ph', label: 'Pulmonary hypertension (RV prominence or loud P2)', weight: 1 },
    { id: 'sd_fib', label: 'Pulmonary fibrosis (exam and CXR)', weight: 1 },
    { id: 'sd_shk', label: 'Shrinking lung (CXR)', weight: 1 },
    { id: 'sd_plf', label: 'Pleural fibrosis (CXR)', weight: 1 },
    { id: 'sd_pi', label: 'Pulmonary infarction (CXR)', weight: 1 },
  ]},
  { title: 'Cardiovascular', items: [
    { id: 'sd_ang', label: 'Angina or coronary artery bypass', weight: 1 },
    { id: 'sd_mi1', label: 'Myocardial infarction (ever) — 1st', weight: 1 },
    { id: 'sd_mi2', label: 'Myocardial infarction — >1', weight: 1 },
    { id: 'sd_cm', label: 'Cardiomyopathy (ventricular dysfunction)', weight: 1 },
    { id: 'sd_vlv', label: 'Valvular disease (diastolic or systolic >3/6)', weight: 1 },
    { id: 'sd_prc', label: 'Pericarditis ≥6 mo or pericardiectomy', weight: 1 },
  ]},
  { title: 'Peripheral Vascular', items: [
    { id: 'sd_cld', label: 'Claudication ≥6 mo', weight: 1 },
    { id: 'sd_mtl', label: 'Minor tissue loss (pulp space)', weight: 1 },
    { id: 'sd_stl1', label: 'Significant tissue loss (ever, digit/limb) — 1 site', weight: 1 },
    { id: 'sd_stl2', label: 'Significant tissue loss — >1 site', weight: 1 },
    { id: 'sd_vt', label: 'Venous thrombosis w/ swelling, ulceration or stasis', weight: 1 },
  ]},
  { title: 'Gastrointestinal', items: [
    { id: 'sd_gi', label: 'Infarction/resection of bowel, spleen, liver, gallbladder (1 site)', weight: 1 },
    { id: 'sd_gi2', label: 'Infarction/resection >1 site', weight: 1 },
    { id: 'sd_mes', label: 'Mesenteric insufficiency', weight: 1 },
    { id: 'sd_cp', label: 'Chronic peritonitis', weight: 1 },
    { id: 'sd_str', label: 'Stricture or upper GI surgery ever', weight: 1 },
    { id: 'sd_pan', label: 'Pancreatic insufficiency requiring enzyme replacement/malabsorption', weight: 1 },
  ]},
  { title: 'Musculoskeletal', items: [
    { id: 'sd_ma', label: 'Muscle atrophy or weakness', weight: 1 },
    { id: 'sd_da', label: 'Deforming or erosive arthritis', weight: 1 },
    { id: 'sd_op', label: 'Osteoporosis with fracture or vertebral collapse', weight: 1 },
    { id: 'sd_avn1', label: 'Avascular necrosis — 1 site', weight: 1 },
    { id: 'sd_avn2', label: 'Avascular necrosis — >1 site', weight: 1 },
    { id: 'sd_om', label: 'Osteomyelitis', weight: 1 },
    { id: 'sd_ten', label: 'Ruptured tendon', weight: 1 },
  ]},
  { title: 'Skin', items: [
    { id: 'sd_sc_alo', label: 'Scarring chronic alopecia', weight: 1 },
    { id: 'sd_sc_sk', label: 'Extensive scarring or panniculum (excl. scalp/pulp)', weight: 1 },
    { id: 'sd_sk_ulc', label: 'Skin ulceration (excl. thrombosis) ≥6 mo', weight: 1 },
  ]},
  { title: 'Endocrine / Gonadal / Malignancy', items: [
    { id: 'sd_gof', label: 'Premature gonadal failure', weight: 1 },
    { id: 'sd_dm', label: 'Diabetes (regardless of treatment)', weight: 1 },
    { id: 'sd_mal1', label: 'Malignancy (excl. dysplasia) — 1 site', weight: 1 },
    { id: 'sd_mal2', label: 'Malignancy — >1 site', weight: 1 },
  ]},
];

// VDI (Vasculitis Damage Index) — 11 categories (≥3 months irreversible)
export const VDI_SYSTEMS = [
  { title: '1. Musculoskeletal', items: [
    { id: 'vd_mw', label: 'Significant muscle atrophy or weakness', weight: 1 },
    { id: 'vd_ea', label: 'Deforming / erosive arthritis', weight: 1 },
    { id: 'vd_op', label: 'Osteoporosis / vertebral collapse', weight: 1 },
    { id: 'vd_avn', label: 'Avascular necrosis', weight: 1 },
    { id: 'vd_om', label: 'Osteomyelitis', weight: 1 },
  ]},
  { title: '2. Skin / Mucous Membranes', items: [
    { id: 'vd_alo', label: 'Alopecia', weight: 1 },
    { id: 'vd_ulc', label: 'Cutaneous ulcers', weight: 1 },
    { id: 'vd_mu', label: 'Mouth ulcers', weight: 1 },
  ]},
  { title: '3. Ocular', items: [
    { id: 'vd_cat', label: 'Cataract', weight: 1 },
    { id: 'vd_ret', label: 'Retinal change / optic atrophy / visual impairment', weight: 1 },
    { id: 'vd_bl', label: 'Blindness (1 or 2 eyes)', weight: 1 },
    { id: 'vd_orb', label: 'Orbital wall destruction / chronic orbital pseudotumor', weight: 1 },
  ]},
  { title: '4. ENT', items: [
    { id: 'vd_hl', label: 'Hearing loss', weight: 1 },
    { id: 'vd_nb', label: 'Nasal blockage / chronic discharge / crusting', weight: 1 },
    { id: 'vd_nbd', label: 'Nasal bridge collapse / septal perforation', weight: 1 },
    { id: 'vd_sin', label: 'Chronic sinusitis / radiological damage', weight: 1 },
    { id: 'vd_sub', label: 'Subglottic stenosis (no/with surgery)', weight: 1 },
  ]},
  { title: '5. Pulmonary', items: [
    { id: 'vd_ph', label: 'Pulmonary hypertension / fibrosis', weight: 1 },
    { id: 'vd_pl', label: 'Pleural fibrosis / chronic asthma', weight: 1 },
    { id: 'vd_pi', label: 'Pulmonary infarction / impaired lung function', weight: 1 },
  ]},
  { title: '6. Cardiovascular', items: [
    { id: 'vd_ang', label: 'Angina / angioplasty / MI', weight: 1 },
    { id: 'vd_cm', label: 'Cardiomyopathy / valvular disease', weight: 1 },
    { id: 'vd_prc', label: 'Pericarditis ≥3 mo / diastolic BP ≥95 or requiring antihypertensives', weight: 1 },
  ]},
  { title: '7. Peripheral Vascular', items: [
    { id: 'vd_ap', label: 'Absent pulses in 1 or more extremities', weight: 1 },
    { id: 'vd_cl', label: 'Major vessel stenosis / tissue loss / complicated venous thrombosis', weight: 1 },
  ]},
  { title: '8. Gastrointestinal', items: [
    { id: 'vd_gi', label: 'Gut infarction / resection', weight: 1 },
    { id: 'vd_mes', label: 'Mesenteric insufficiency / pancreatic insufficiency / chronic peritonitis', weight: 1 },
  ]},
  { title: '9. Renal', items: [
    { id: 'vd_gfr', label: 'Estimated/measured GFR ≤50%', weight: 1 },
    { id: 'vd_pr', label: 'Proteinuria ≥0.5 g/24h', weight: 1 },
    { id: 'vd_esrd', label: 'End-stage renal disease', weight: 1 },
  ]},
  { title: '10. Neuropsychiatric', items: [
    { id: 'vd_cog', label: 'Cognitive impairment / major psychosis / seizures', weight: 1 },
    { id: 'vd_cva', label: 'CVA (1st or recurrent) / cord lesion / cranial nerve lesion', weight: 1 },
    { id: 'vd_pn', label: 'Peripheral neuropathy', weight: 1 },
  ]},
  { title: '11. Other (Drug / Endocrine)', items: [
    { id: 'vd_gf', label: 'Gonadal failure / marrow failure / diabetes', weight: 1 },
    { id: 'vd_mal', label: 'Malignancy / chemical cystitis', weight: 1 },
  ]},
];

// Steroid potency equivalents (mg equivalent to 5 mg Prednisolone)
export const STEROIDS = [
  { id: 'prednisolone', name: 'Prednisolone / Prednisone', eq5: 5, halfLife: 'Intermediate (12–36h)' },
  { id: 'methylpred', name: 'Methylprednisolone', eq5: 4, halfLife: 'Intermediate (12–36h)' },
  { id: 'triamcinolone', name: 'Triamcinolone', eq5: 4, halfLife: 'Intermediate (12–36h)' },
  { id: 'deflazacort', name: 'Deflazacort', eq5: 6, halfLife: 'Intermediate' },
  { id: 'dexamethasone', name: 'Dexamethasone', eq5: 0.75, halfLife: 'Long (36–72h)' },
  { id: 'betamethasone', name: 'Betamethasone', eq5: 0.6, halfLife: 'Long (36–72h)' },
  { id: 'hydrocortisone', name: 'Hydrocortisone', eq5: 20, halfLife: 'Short (8–12h)' },
  { id: 'cortisone', name: 'Cortisone Acetate', eq5: 25, halfLife: 'Short (8–12h)' },
];

// SLE LLDAS & DORIS check items
export const LLDAS_DORIS_ITEMS = [
  { id: 'ld_sledai', group: 'LLDAS', label: 'SLEDAI-2K ≤ 4 (ไม่มี major organ activity: renal, CNS, cardiopulmonary, vasculitis, fever, hemolytic anemia, GI)', weight: 1 },
  { id: 'ld_new', group: 'LLDAS', label: 'ไม่มี new feature ของ lupus disease activity เทียบครั้งก่อน', weight: 1 },
  { id: 'ld_pga', group: 'LLDAS', label: 'SELENA-SLEDAI PGA ≤ 1 (scale 0–3)', weight: 1 },
  { id: 'ld_pred', group: 'LLDAS', label: 'Prednisolone (หรือเทียบเท่า) ≤ 7.5 mg/day', weight: 1 },
  { id: 'ld_imm', group: 'LLDAS', label: 'Standard maintenance doses ของ immunosuppressants / approved biologics (well tolerated)', weight: 1 },
  { id: 'dr_clin', group: 'DORIS', label: 'Clinical SLEDAI = 0 (ไม่นับ serological dsDNA/C3/C4)', weight: 1 },
  { id: 'dr_pga', group: 'DORIS', label: 'Physician Global Assessment (PGA) < 0.5 (scale 0–3)', weight: 1 },
  { id: 'dr_pred', group: 'DORIS', label: 'Prednisolone (หรือเทียบเท่า) ≤ 5 mg/day (อนุญาต HCQ และ stable IS/biologics)', weight: 1 },
];

// Calculation helpers
export function calcDAS28(tjc, sjc, gh, esr, crpMgL) {
  const res = { esr: null, crp: null };
  if (esr !== null && esr > 0) {
    const v = 0.56 * Math.sqrt(Math.max(0, tjc)) + 0.28 * Math.sqrt(Math.max(0, sjc)) + 0.70 * Math.log(esr) + 0.014 * gh;
    res.esr = Math.round(v * 100) / 100;
  }
  if (crpMgL !== null && crpMgL >= 0) {
    const v = 0.56 * Math.sqrt(Math.max(0, tjc)) + 0.28 * Math.sqrt(Math.max(0, sjc)) + 0.36 * Math.log(crpMgL + 1) + 0.014 * gh + 0.96;
    res.crp = Math.round(v * 100) / 100;
  }
  return res;
}

export function interpretDAS28(val, isCrp = false) {
  if (val === null || isNaN(val)) return { label: '—', color: 'neutral' };
  const c1 = isCrp ? 2.6 : 2.6;
  const c2 = isCrp ? 3.2 : 3.2;
  const c3 = 5.1;
  if (val <= c1) return { label: 'Remission (โรคสงบ)', color: 'green' };
  if (val <= c2) return { label: 'Low Disease Activity', color: 'teal' };
  if (val <= c3) return { label: 'Moderate Disease Activity', color: 'amber' };
  return { label: 'High Disease Activity', color: 'red' };
}

export function interpretCDAI(val) {
  if (val <= 2.8) return { label: 'Remission (≤2.8)', color: 'green' };
  if (val <= 10) return { label: 'Low Activity (2.9–10)', color: 'teal' };
  if (val <= 22) return { label: 'Moderate Activity (10.1–22)', color: 'amber' };
  return { label: 'High Activity (>22)', color: 'red' };
}

export function interpretSDAI(val) {
  if (val <= 3.3) return { label: 'Remission (≤3.3)', color: 'green' };
  if (val <= 11) return { label: 'Low Activity (3.4–11)', color: 'teal' };
  if (val <= 26) return { label: 'Moderate Activity (11.1–26)', color: 'amber' };
  return { label: 'High Activity (>26)', color: 'red' };
}

export function interpretASDAS(val) {
  if (val === null || isNaN(val)) return { label: '—', color: 'neutral' };
  if (val < 1.3) return { label: 'Inactive Disease (<1.3)', color: 'green' };
  if (val < 2.1) return { label: 'Low Disease Activity (1.3–2.0)', color: 'teal' };
  if (val <= 3.5) return { label: 'High Disease Activity (2.1–3.5)', color: 'amber' };
  return { label: 'Very High Disease Activity (>3.5)', color: 'red' };
}

export function interpretDAPSA(val) {
  if (val <= 4) return { label: 'Remission (≤4)', color: 'green' };
  if (val <= 14) return { label: 'Low Activity (4.1–14)', color: 'teal' };
  if (val <= 28) return { label: 'Moderate Activity (14.1–28)', color: 'amber' };
  return { label: 'High Activity (>28)', color: 'red' };
}

export function interpretSLEDAI(val) {
  if (val === 0) return { label: 'No Activity (0)', color: 'green' };
  if (val <= 5) return { label: 'Mild Activity (1–5)', color: 'teal' };
  if (val <= 10) return { label: 'Moderate Activity (6–10)', color: 'amber' };
  if (val <= 19) return { label: 'High Activity (11–19)', color: 'red' };
  return { label: 'Very High Activity (≥20)', color: 'red' };
}

export function calcCKDEPI2021(scr, age, sex) {
  if (!scr || scr <= 0 || !age || age <= 0) return null;
  const isF = sex === 'female';
  const k = isF ? 0.7 : 0.9;
  const a = isF ? -0.241 : -0.302;
  const f = isF ? 1.012 : 1.0;
  const ratio = scr / k;
  const egfr = 142 * Math.pow(Math.min(ratio, 1), a) * Math.pow(Math.max(ratio, 1), -1.200) * Math.pow(0.9938, age) * f;
  return Math.round(egfr * 10) / 10;
}

// ============================================================
// Specialized Rheumatology Calculators Data & Helpers
// ============================================================

// SELENA-SLEDAI / SLEDAI-2K Flare Index (SFI) criteria checkboxes
export const SFI_MILD_MOD_ITEMS = [
  { id: 'sfm_skin', label: 'New/worse discoid, photosensitive, profundus, cutaneous vasculitis, bullous lupus' },
  { id: 'sfm_muc', label: 'New/worse nasopharyngeal ulcers, pleuritis, pericarditis, arthritis, หรือ fever จาก SLE' },
  { id: 'sfm_gc', label: 'เพิ่มขนาด Prednisone (แต่ยังคง ≤ 0.5 mg/kg/day)' },
  { id: 'sfm_drug', label: 'เริ่ม NSAID หรือ Hydroxychloroquine เพื่อควบคุมกิจกรรมโรค SLE' },
];

export const SFI_SEVERE_ITEMS = [
  { id: 'sfs_org', label: 'New/worse CNS-SLE, vasculitis, nephritis, myositis, Plt <60,000, หรือ hemolytic anemia (Hb <7 หรือลดลง >3 g/dL) ที่ต้องเพิ่ม steroid เป็น 2 เท่า หรือ >0.5 mg/kg/day' },
  { id: 'sfs_hosp', label: 'ต้องนอนโรงพยาบาล (Hospitalization) เนื่องจากโรค SLE กำเริบ' },
  { id: 'sfs_is', label: 'เริ่มยากดภูมิคุ้มกันตัวใหม่ (Cyclophosphamide, Azathioprine, Methotrexate หรือ MMF) เพื่อคุม SLE' },
  { id: 'sfs_gc', label: 'เพิ่มขนาด Prednisone เป็น > 0.5 mg/kg/day' },
];

// BILAG-2004 9 Organ Systems (A=12, B=8, C=1, D=0, E=0)
export const BILAG_SYSTEMS = [
  { id: 'const', title: '1. Constitutional (อาการทั่วไป)', hint: 'ไข้, น้ำหนักลด, เบื่ออาหาร, ต่อมน้ำเหลืองโต' },
  { id: 'muco', title: '2. Mucocutaneous (ผิวหนังและเยื่อบุ)', hint: 'ผื่น SCLE/ACLE/DLE, แผลในปาก, ผมร่วง, cutaneous vasculitis' },
  { id: 'neuro', title: '3. Neuropsychiatric (ระบบประสาทและจิตเวช)', hint: 'ชัก, จิตเวช, stroke, myelitis, neuropathy' },
  { id: 'msk', title: '4. Musculoskeletal (ข้อและกล้ามเนื้อ)', hint: 'synovitis, arthritis, myositis, tendonitis' },
  { id: 'cardio', title: '5. Cardiorespiratory (หัวใจและปอด)', hint: 'serositis, pneumonitis, pulmonary hemorrhage, myocarditis' },
  { id: 'gi', title: '6. Gastrointestinal (ทางเดินอาหาร)', hint: 'lupus enteritis, peritonitis, pancreatitis, hepatitis' },
  { id: 'oph', title: '7. Ophthalmic (ดวงตา)', hint: 'retinal vasculitis, scleritis, episcleritis, optic neuritis' },
  { id: 'renal', title: '8. Renal (ไต)', hint: 'proteinuria, active urine sediment, rising Cr, biopsy-proven LN' },
  { id: 'hem', title: '9. Hematological (โลหิตวิทยา)', hint: 'hemolytic anemia, thrombocytopenia, neutropenia, TTP-like' },
];

export const BILAG_GRADES = [
  { code: 'E', pts: 0, label: 'E (0) — Never affected', color: 'neutral' },
  { code: 'D', pts: 0, label: 'D (0) — Inactive (เคยเป็นแต่สงบแล้ว)', color: 'green' },
  { code: 'C', pts: 1, label: 'C (1) — Mild disease', color: 'teal' },
  { code: 'B', pts: 8, label: 'B (8) — Moderate active disease', color: 'amber' },
  { code: 'A', pts: 12, label: 'A (12) — Severe active disease', color: 'red' },
];

// PASDAS (GRAPPA / GRACE Composite for PsA)
export function calcPASDAS({ ptgaMm, phgaMm, sf36Pcs, sjc66, tjc68, lei, dactylitis, crpMgL }) {
  const val = (
    0.18 * Math.sqrt(Math.max(0, ptgaMm)) +
    0.159 * Math.sqrt(Math.max(0, phgaMm)) -
    0.253 * Math.sqrt(Math.max(0, sf36Pcs)) +
    0.101 * Math.log(Math.max(0, sjc66) + 1) +
    0.048 * Math.log(Math.max(0, tjc68) + 1) +
    0.23 * Math.log(Math.max(0, lei) + 1) +
    0.377 * Math.log(Math.max(0, dactylitis) + 1) +
    0.102 * Math.log(Math.max(0, crpMgL) + 1) +
    2
  ) * 1.5;
  return Math.round(val * 100) / 100;
}

export function interpretPASDAS(val) {
  if (val <= 1.9) return { label: 'Remission (≤1.9)', color: 'green' };
  if (val < 3.2) return { label: 'Low Activity (>1.9–<3.2)', color: 'teal' };
  if (val <= 5.4) return { label: 'Moderate Activity (3.2–5.4)', color: 'amber' };
  return { label: 'High Activity (>5.4)', color: 'red' };
}

// Five-Factor Score (FFS 2009)
export const FFS_ITEMS = [
  { id: 'ffs_age', label: 'Age > 65 years', desc: 'อายุมากกว่า 65 ปี ณ วันที่วินิจฉัย', weight: 1 },
  { id: 'ffs_card', label: 'Cardiac symptoms / involvement', desc: 'ภาวะกล้ามเนื้อหัวใจ/เยื่อหุ้มหัวใจ/หลอดเลือดหัวใจขาดเลือดจาก vasculitis', weight: 1 },
  { id: 'ffs_gi', label: 'Gastrointestinal involvement', desc: 'เลือดออก, ทะลุ, กล้ามเนื้อลำไส้ขาดเลือด หรือตับอ่อนอักเสบ', weight: 1 },
  { id: 'ffs_ren', label: 'Renal insufficiency (SCr > 1.7 mg/dL / 150 µmol/L)', desc: 'การทำงานของไตเสื่อมคงที่', weight: 1 },
  { id: 'ffs_noent', label: 'Absence of ENT manifestations (เฉพาะ GPA / EGPA)', desc: 'ไม่มีอาการทางหู-คอ-จมูก (สัมพันธ์กับการพยากรณ์โรคที่แย่กว่า)', weight: 1 },
];

// HScore (Fardet et al. 2014) options & official probability lookup table
export const HSCORE_FIELDS = [
  { id: 'immuno', title: '1. Known underlying immunosuppression', options: [
    { label: 'No (ไม่มี)', pts: 0 }, { label: 'Yes (HIV+, ยากดภูมิคุ้มกันระยะยาว)', pts: 18 },
  ]},
  { id: 'temp', title: '2. Maximal Temperature (°C)', options: [
    { label: '< 38.4 °C', pts: 0 }, { label: '38.4 – 39.4 °C', pts: 33 }, { label: '> 39.4 °C', pts: 49 },
  ]},
  { id: 'organ', title: '3. Organomegaly (ตับ/ม้ามโต)', options: [
    { label: 'No', pts: 0 }, { label: 'Hepatomegaly OR splenomegaly', pts: 23 }, { label: 'Hepatomegaly AND splenomegaly', pts: 38 },
  ]},
  { id: 'cyto', title: '4. Number of Cytopenias (Hb ≤9.2, WBC ≤5k, Plt ≤110k)', options: [
    { label: '1 lineage', pts: 0 }, { label: '2 lineages', pts: 24 }, { label: '3 lineages', pts: 34 },
  ]},
  { id: 'ferr', title: '5. Ferritin (ng/mL or µg/L)', options: [
    { label: '< 2,000', pts: 0 }, { label: '2,000 – 6,000', pts: 35 }, { label: '> 6,000', pts: 50 },
  ]},
  { id: 'tg', title: '6. Triglycerides (mg/dL | mmol/L)', options: [
    { label: '< 133 mg/dL (< 1.5 mmol/L)', pts: 0 },
    { label: '133 – 354 mg/dL (1.5 – 4.0 mmol/L)', pts: 44 },
    { label: '> 354 mg/dL (> 4.0 mmol/L)', pts: 64 },
  ]},
  { id: 'fib', title: '7. Fibrinogen (mg/dL | g/L)', options: [
    { label: '> 250 mg/dL (> 2.5 g/L)', pts: 0 }, { label: '≤ 250 mg/dL (≤ 2.5 g/L)', pts: 30 },
  ]},
  { id: 'ast', title: '8. AST / SGOT (U/L)', options: [
    { label: '< 30 U/L', pts: 0 }, { label: '≥ 30 U/L', pts: 19 },
  ]},
  { id: 'bm', title: '9. Hemophagocytosis on bone marrow aspirate', options: [
    { label: 'No / Not done', pts: 0 }, { label: 'Yes (พบ hemophagocytosis)', pts: 35 },
  ]},
];

const HSCORE_PROB_TABLE = [
  [0, 0.2], [90, 0.8], [100, 1], [110, 3], [120, 5], [130, 9],
  [140, 16], [150, 25], [160, 40], [170, 54], [180, 70], [190, 80],
  [200, 88], [210, 93], [220, 96], [230, 98], [240, 99], [250, 99.5],
];

export function hscoreProbability(score) {
  if (score <= 90) return '< 1%';
  if (score >= 250) return '> 99%';
  for (let i = 0; i < HSCORE_PROB_TABLE.length - 1; i++) {
    const [s1, p1] = HSCORE_PROB_TABLE[i];
    const [s2, p2] = HSCORE_PROB_TABLE[i + 1];
    if (score >= s1 && score <= s2) {
      const interp = p1 + ((score - s1) / (s2 - s1)) * (p2 - p1);
      return `${Math.round(interp)}%`;
    }
  }
  return '—';
}
