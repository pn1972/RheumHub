// Verified Rheumatology Classification & Diagnostic Criteria Data
// Sources: ACR, EULAR, ASAS, CASPAR, Yamaguchi

export const CRITERIA_CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด', labelEn: 'All' },
  { id: 'arthritis', label: 'RA / SpA / PsA', labelEn: 'Arthritis' },
  { id: 'ctd', label: 'SLE / SSc / IIM / SjS', labelEn: 'CTD' },
  { id: 'vasculitis', label: 'Vasculitis / PMR', labelEn: 'Vasculitis' },
  { id: 'crystal', label: 'Gout / APS / อื่นๆ', labelEn: 'Other' },
];

export const CRITERIA_LIST = [
  {
    id: 'ra-2010',
    title: 'RA — 2010 ACR/EULAR Classification Criteria',
    shortTitle: 'RA (2010 ACR/EULAR)',
    disease: 'Rheumatoid Arthritis',
    category: 'arthritis',
    year: 2010,
    type: 'classification',
    threshold: 6,
    maxScore: 10,
    summary: 'เกณฑ์จำแนกโรคข้ออักเสบรูมาตอยด์ระยะเริ่มแรก เน้นจำนวนข้อขนาดเล็ก, RF/ACPA, ESR/CRP และระยะเวลา ≥6 สัปดาห์',
    entryGate: {
      label: 'มีข้ออักเสบ (definite clinical synovitis) อย่างน้อย 1 ข้อ และไม่สามารถอธิบายได้ดีกว่าด้วยโรคอื่น',
      desc: 'หมายเหตุ: ใช้กับผู้ป่วยที่ไม่มี erosion แบบจำเพาะของ RA (หากมี typical erosion อยู่แล้วถือว่าเข้าได้)'
    },
    domains: [
      {
        id: 'joints',
        title: 'A. Joint Involvement (จำนวนและขนาดข้อที่อักเสบ)',
        hint: 'เลือกได้ 1 ข้อ (สูงสุดเท่านั้น) — ไม่รวม DIP, 1st CMC, 1st MTP',
        mode: 'radio',
        options: [
          { id: 'j1', label: '1 large joint', desc: 'ข้อใหญ่ 1 ข้อ (ไหล่, ศอก, สะโพก, เข่า, ข้อเท้า)', weight: 0 },
          { id: 'j2', label: '2–10 large joints', desc: 'ข้อใหญ่ 2–10 ข้อ', weight: 1 },
          { id: 'j3', label: '1–3 small joints (with or without large joints)', desc: 'ข้อเล็ก 1–3 ข้อ (MCP, PIP, 2–5th MTP, thumb IP, ข้อมือ)', weight: 2 },
          { id: 'j4', label: '4–10 small joints (with or without large joints)', desc: 'ข้อเล็ก 4–10 ข้อ', weight: 3 },
          { id: 'j5', label: '>10 joints (at least 1 small joint)', desc: 'มากกว่า 10 ข้อ โดยต้องมีข้อเล็กอย่างน้อย 1 ข้อ', weight: 5 },
        ]
      },
      {
        id: 'serology',
        title: 'B. Serology (RF / ACPA)',
        hint: 'เลือกผลสูงสุดอย่างน้อย 1 รายการ',
        mode: 'radio',
        options: [
          { id: 's0', label: 'Negative RF and Negative ACPA', desc: '≤ Upper Limit of Normal (ULN)', weight: 0 },
          { id: 's2', label: 'Low-positive RF or Low-positive ACPA', desc: '>ULN แต่ ≤3×ULN', weight: 2 },
          { id: 's3', label: 'High-positive RF or High-positive ACPA', desc: '>3×ULN', weight: 3 },
        ]
      },
      {
        id: 'apr',
        title: 'C. Acute-phase Reactants',
        hint: 'เลือกได้ 1 ข้อ',
        mode: 'radio',
        options: [
          { id: 'a0', label: 'Normal CRP and Normal ESR', desc: 'อยู่ในเกณฑ์ปกติตามห้องปฏิบัติการ', weight: 0 },
          { id: 'a1', label: 'Abnormal CRP or Abnormal ESR', desc: 'ค่าใดค่าหนึ่งสูงกว่าปกติ', weight: 1 },
        ]
      },
      {
        id: 'duration',
        title: 'D. Duration of Symptoms',
        hint: 'ระยะเวลาที่มีอาการข้ออักเสบ',
        mode: 'radio',
        options: [
          { id: 'd0', label: '<6 weeks', desc: 'น้อยกว่า 6 สัปดาห์', weight: 0 },
          { id: 'd1', label: '≥6 weeks', desc: '6 สัปดาห์ขึ้นไป', weight: 1 },
        ]
      }
    ],
    pearl: 'ผู้ป่วยที่เป็น early seronegative RA อาจได้คะแนน <6 ในช่วงแรก ควรติดตามอาการและตรวจซ้ำ ไม่ควรปฏิเสธการรักษาถ้าคลินิกเข้าได้ชัดเจน',
    reference: { text: 'Aletaha D et al. Ann Rheum Dis. 2010;69(9):1580–1588.', url: 'https://doi.org/10.1136/ard.2010.138461' }
  },
  {
    id: 'sle-2019',
    title: 'SLE — 2019 ACR/EULAR Classification Criteria',
    shortTitle: 'SLE (2019 ACR/EULAR)',
    disease: 'Systemic Lupus Erythematosus',
    category: 'ctd',
    year: 2019,
    type: 'classification',
    threshold: 10,
    maxScore: 40,
    requireClinicalDomain: true,
    summary: 'เกณฑ์มาตรฐานสำหรับ SLE: ต้องมี ANA ≥1:80 และคะแนนรวม ≥10 คะแนน (อย่างน้อย 1 clinical criterion)',
    entryGate: {
      label: 'ANA titer ≥1:80 บน HEp-2 cells หรือการตรวจเทียบเท่า (เคยบวกอย่างน้อย 1 ครั้ง)',
      desc: 'เป็นเงื่อนไขบังคับเริ่มต้น (Entry criterion) หากไม่ผ่านเกณฑ์นี้จะไม่สามารถ classify ด้วยเกณฑ์ปี 2019 ได้'
    },
    domains: [
      {
        id: 'constitutional', group: 'clinical',
        title: 'Constitutional (อาการทั่วไป)',
        hint: 'นับคะแนนสูงสุดเพียง 1 ข้อในหมวดนี้',
        mode: 'radio',
        options: [{ id: 'c_fev', label: 'Fever', desc: 'ไข้ >38.3°C ที่ไม่มีสาเหตุอื่น', weight: 2 }]
      },
      {
        id: 'hematologic', group: 'clinical',
        title: 'Hematologic (ระบบโลหิตวิทยา)',
        hint: 'นับเฉพาะข้อที่มีคะแนนสูงสุด',
        mode: 'radio',
        options: [
          { id: 'h_leu', label: 'Leukopenia', desc: 'WBC <4,000 /mm³', weight: 3 },
          { id: 'h_plt', label: 'Thrombocytopenia', desc: 'Platelets <100,000 /mm³', weight: 4 },
          { id: 'h_aih', label: 'Autoimmune hemolysis', desc: 'เม็ดเลือดแดงแตกจากภูมิคุ้มกัน', weight: 4 },
        ]
      },
      {
        id: 'neuropsychiatric', group: 'clinical',
        title: 'Neuropsychiatric (ระบบประสาทและจิตเวช)',
        hint: 'นับเฉพาะข้อที่มีคะแนนสูงสุด',
        mode: 'radio',
        options: [
          { id: 'n_del', label: 'Delirium', desc: 'ภาวะสับสนเฉียบพลัน', weight: 2 },
          { id: 'n_psy', label: 'Psychosis', desc: 'อาการทางจิต', weight: 3 },
          { id: 'n_sei', label: 'Seizure', desc: 'ชักแบบ generalized หรือ focal โดยไม่มีสาเหตุอื่น', weight: 5 },
        ]
      },
      {
        id: 'mucocutaneous', group: 'clinical',
        title: 'Mucocutaneous (ผิวหนังและเยื่อบุ)',
        hint: 'นับเฉพาะข้อที่มีคะแนนสูงสุด',
        mode: 'radio',
        options: [
          { id: 'm_alo', label: 'Non-scarring alopecia', desc: 'ผมร่วงแบบไม่มีแผลเป็น', weight: 2 },
          { id: 'm_ulc', label: 'Oral ulcers', desc: 'แผลในปากโดยแพทย์ตรวจพบ', weight: 2 },
          { id: 'm_scle', label: 'Subacute cutaneous OR discoid lupus', desc: 'ผื่น SCLE หรือ DLE', weight: 4 },
          { id: 'm_acle', label: 'Acute cutaneous lupus', desc: 'ผื่น malar rash หรือ generalized acute cutaneous lupus', weight: 6 },
        ]
      },
      {
        id: 'serosal', group: 'clinical',
        title: 'Serosal (เยื่อหุ้มปอด/หัวใจ)',
        hint: 'นับเฉพาะข้อที่มีคะแนนสูงสุด',
        mode: 'radio',
        options: [
          { id: 'sr_eff', label: 'Pleural or pericardial effusion', desc: 'มีน้ำในช่องเยื่อหุ้มปอดหรือหัวใจ (imaging)', weight: 5 },
          { id: 'sr_per', label: 'Acute pericarditis', desc: 'เยื่อหุ้มหัวใจอักเสบเฉียบพลัน', weight: 6 },
        ]
      },
      {
        id: 'msk', group: 'clinical',
        title: 'Musculoskeletal (ระบบกล้ามเนื้อและข้อ)',
        hint: 'นับเฉพาะข้อสูงสุด',
        mode: 'radio',
        options: [{ id: 'mk_art', label: 'Joint involvement', desc: 'Synovitis ≥2 ข้อ หรือกดเจ็บ ≥2 ข้อร่วมกับฝืดเช้า ≥30 นาที', weight: 6 }]
      },
      {
        id: 'renal', group: 'clinical',
        title: 'Renal (ไต)',
        hint: 'นับเฉพาะข้อที่มีคะแนนสูงสุด',
        mode: 'radio',
        options: [
          { id: 'r_pro', label: 'Proteinuria >0.5 g/24h', desc: 'หรือ UPCR เทียบเท่า >0.5 g/g', weight: 4 },
          { id: 'r_25', label: 'Renal biopsy Class II or V lupus nephritis', desc: 'ISN/RPS Class II หรือ V', weight: 8 },
          { id: 'r_34', label: 'Renal biopsy Class III or IV lupus nephritis', desc: 'ISN/RPS Class III หรือ IV (เพียงข้อเดียวครบ 10 คะแนน)', weight: 10 },
        ]
      },
      {
        id: 'apl', group: 'immunologic',
        title: 'Antiphospholipid Antibodies',
        hint: 'Immunologic domain',
        mode: 'radio',
        options: [{ id: 'im_apl', label: 'Anti-cardiolipin, Anti-β2GPI, or Lupus anticoagulant', desc: 'ระดับปานกลาง-สูง (aCL/β2GPI >40 หรือ LA+)', weight: 2 }]
      },
      {
        id: 'complement', group: 'immunologic',
        title: 'Complement Proteins',
        hint: 'นับเฉพาะข้อสูงสุด',
        mode: 'radio',
        options: [
          { id: 'im_c1', label: 'Low C3 OR low C4', desc: 'ค่าต่ำตัวใดตัวหนึ่ง', weight: 3 },
          { id: 'im_c2', label: 'Low C3 AND low C4', desc: 'ต่ำทั้งคู่', weight: 4 },
        ]
      },
      {
        id: 'sle_ab', group: 'immunologic',
        title: 'SLE-Specific Antibodies',
        hint: 'Immunologic domain',
        mode: 'radio',
        options: [{ id: 'im_ab', label: 'Anti-dsDNA antibody OR Anti-Smith antibody', desc: 'ผลบวกจำเพาะต่อ SLE', weight: 6 }]
      },
    ],
    pearl: 'กฎสำคัญ: ห้ามนับเกณฑ์ที่มีสาเหตุอื่นอธิบายได้ดีกว่า (เช่น thrombocytopenia จากยาหรือการติดเชื้อ) และในแต่ละ domain นับเพียงข้อที่ได้คะแนนสูงสุดข้อเดียวเท่านั้น',
    reference: { text: 'Aringer M et al. Ann Rheum Dis. 2019;78(9):1151–1159.', url: 'https://doi.org/10.1136/annrheumdis-2018-214819' }
  },
  {
    id: 'axspa-2009',
    title: 'axSpA — 2009 ASAS Classification Criteria',
    shortTitle: 'axSpA (2009 ASAS)',
    disease: 'Axial Spondyloarthritis',
    category: 'arthritis',
    year: 2009,
    type: 'classification',
    engine: 'asas-axspa',
    summary: 'แยกตาม Imaging arm (sacroiliitis + ≥1 SpA feature) หรือ Clinical arm (HLA-B27 + ≥2 SpA features)',
    entryGate: {
      label: 'ปวดหลังเรื้อรัง ≥3 เดือน และเริ่มมีอาการที่อายุ <45 ปี',
      desc: 'ต้องผ่านเงื่อนไขนี้ก่อนจึงจะใช้ Imaging หรือ Clinical arm'
    },
    domains: [
      {
        id: 'imaging_arm',
        title: 'Imaging Arm Prerequisite',
        hint: 'Sacroiliitis on imaging',
        mode: 'checkbox',
        options: [
          { id: 'sac_img', label: 'Sacroiliitis on imaging', desc: 'Active inflammation (bone marrow edema) บน MRI หรือ definite radiographic sacroiliitis ตาม modified New York criteria', weight: 1 },
        ]
      },
      {
        id: 'hlab27',
        title: 'HLA-B27 Status',
        hint: 'จำเป็นสำหรับ Clinical arm (และนับเป็น 1 SpA feature ใน Imaging arm ด้วย)',
        mode: 'checkbox',
        options: [
          { id: 'hla_pos', label: 'HLA-B27 positive', desc: 'ตรวจพบยีน HLA-B27', weight: 1 },
        ]
      },
      {
        id: 'spa_features',
        title: 'SpA Features (ลักษณะจำเพาะของ SpA)',
        hint: 'เลือกทุกข้อที่พบ',
        mode: 'checkbox',
        options: [
          { id: 'f_ibp', label: 'Inflammatory back pain (IBP)', desc: 'ปวดหลังกลางคืน/เช้า ฝืด >30 นาที ดีขึ้นเมื่อขยับ ไม่ดีขึ้นเมื่อพัก', weight: 1 },
          { id: 'f_art', label: 'Arthritis', desc: 'ข้ออักเสบ (มัก asymmetric oligoarthritis)', weight: 1 },
          { id: 'f_ent', label: 'Enthesitis (heel)', desc: 'เอ็นอักเสบบริเวณส้นเท้า (Achilles/plantar fascia)', weight: 1 },
          { id: 'f_uve', label: 'Uveitis', desc: 'Anterior uveitis ยืนยันโดยจักษุแพทย์', weight: 1 },
          { id: 'f_dac', label: 'Dactylitis', desc: 'นิ้วบวมทั้งนิ้ว (sausage digit)', weight: 1 },
          { id: 'f_pso', label: 'Psoriasis', desc: 'โรคสะเก็ดเงิน', weight: 1 },
          { id: 'f_ibd', label: "Crohn's disease / Ulcerative colitis", desc: 'โรคลำไส้อักเสบเรื้อรัง', weight: 1 },
          { id: 'f_nsaid', label: 'Good response to NSAIDs', desc: 'อาการดีขึ้นชัดเจนภายใน 24–48 ชม.', weight: 1 },
          { id: 'f_fhx', label: 'Family history for SpA', desc: 'ญาติสายตรงเป็น SpA, psoriasis, uveitis, ReA, IBD', weight: 1 },
          { id: 'f_crp', label: 'Elevated CRP', desc: 'CRP สูงขึ้นจากโรคปวดหลังที่ไม่มีสาเหตุอื่น', weight: 1 },
        ]
      }
    ],
    pearl: 'ระวังการแปลผล MRI SI joint ที่บวกแบบไม่จำเพาะ (เช่น นักวิ่ง, หญิงหลังคลอด, degenerative changes) เพราะอาจทำให้ overclassify เป็น nr-axSpA',
    reference: { text: 'Rudwaleit M et al. Ann Rheum Dis. 2009;68(6):777–783.', url: 'https://doi.org/10.1136/ard.2009.108233' }
  },
  {
    id: 'psa-caspar',
    title: 'PsA — 2006 CASPAR Classification Criteria',
    shortTitle: 'PsA (2006 CASPAR)',
    disease: 'Psoriatic Arthritis',
    category: 'arthritis',
    year: 2006,
    type: 'classification',
    threshold: 3,
    maxScore: 6,
    summary: 'Sensitivity 91.4%, Specificity 98.7% — ต้องมี inflammatory articular disease + คะแนน ≥3/6',
    entryGate: {
      label: 'มี Inflammatory articular disease (ข้อ, กระดูกสันหลัง หรือ enthesis)',
      desc: 'ต้องผ่านเกณฑ์เริ่มต้นก่อนจึงคำนวณคะแนน CASPAR'
    },
    domains: [
      {
        id: 'psoriasis',
        title: '1. Evidence of Psoriasis (เลือกข้อเดียวสูงสุด)',
        hint: 'Current psoriasis ได้ 2 คะแนน',
        mode: 'radio',
        options: [
          { id: 'p_cur', label: 'Current psoriasis', desc: 'มีผื่นสะเก็ดเงินที่ผิวหนัง/หนังศีรษะปัจจุบันโดยแพทย์ยืนยัน', weight: 2 },
          { id: 'p_hx', label: 'Personal history of psoriasis', desc: 'เคยมีประวัติเป็นสะเก็ดเงินมาก่อน', weight: 1 },
          { id: 'p_fhx', label: 'Family history of psoriasis', desc: 'ญาติสายตรง (1st/2nd degree) เป็นสะเก็ดเงิน', weight: 1 },
        ]
      },
      {
        id: 'other',
        title: '2–5. ลักษณะอื่นที่สนับสนุน PsA',
        hint: 'เลือกได้หลายข้อ (ข้อละ 1 คะแนน)',
        mode: 'checkbox',
        options: [
          { id: 'nail', label: 'Typical psoriatic nail dystrophy', desc: 'Onycholysis, pitting, hyperkeratosis', weight: 1 },
          { id: 'rf_neg', label: 'Negative Rheumatoid Factor (RF)', desc: 'ผลตรวจ RF ให้ผลลบ', weight: 1 },
          { id: 'dact', label: 'Dactylitis (current or history)', desc: 'นิ้วบวมทั้งนิ้วในปัจจุบันหรือบันทึกโดยแพทย์รูมาโตฯ', weight: 1 },
          { id: 'xray', label: 'Radiographic evidence of juxta-articular new bone formation', desc: 'ภาพถ่ายรังสีมือ/เท้าพบกระดูกงอกใหม่ข้างข้อ (ไม่นับ osteophyte)', weight: 1 },
        ]
      }
    ],
    pearl: 'ผู้ป่วย PsA ประมาณ 10–15% เกิดข้ออักเสบก่อนมีผื่นผิวหนัง (psoriasis sine psoriasis) — อย่าลืมตรวจเล็บ รอยพับก้น และหนังศีรษะอย่างละเอียด',
    reference: { text: 'Taylor W et al. Arthritis Rheum. 2006;54(8):2665–2673.', url: 'https://doi.org/10.1002/art.21972' }
  },
  {
    id: 'gout-2015',
    title: 'Gout — 2015 ACR/EULAR Classification Criteria',
    shortTitle: 'Gout (2015 ACR/EULAR)',
    disease: 'Gout',
    category: 'crystal',
    year: 2015,
    type: 'classification',
    threshold: 8,
    maxScore: 23,
    summary: 'หากพบ MSU crystals ถือว่าเข้าได้ทันที (Sufficient criterion) มิฉะนั้นคำนวณคะแนน ≥8/23',
    entryGate: {
      label: 'มีอาการบวม ปวด หรือกดเจ็บอย่างน้อย 1 ครั้งที่ข้อส่วนปลายหรือ bursa',
      desc: 'Entry criterion ก่อนใช้เกณฑ์ Sufficiency หรือ Domains ด้านล่าง'
    },
    sufficiency: {
      id: 'msu_pos',
      label: 'พบ Monosodium urate (MSU) crystals ในน้ำไขข้อ/bursa หรือ tophus',
      desc: 'Sufficient criterion — ยืนยันการจำแนกเป็นโรคเกาต์ทันทีโดยไม่ต้องนับคะแนนส่วนอื่น'
    },
    domains: [
      {
        id: 'pattern',
        title: 'Pattern of Joint/Bursa Involvement',
        hint: 'นับคะแนนสูงสุดข้อเดียว',
        mode: 'radio',
        options: [
          { id: 'gp1', label: 'Ankle or midfoot', desc: 'ข้อเท้าหรือกลางเท้า (ไม่รวม 1st MTP)', weight: 1 },
          { id: 'gp2', label: 'Involvement of 1st MTP joint (podagra)', desc: 'ข้อโคนนิ้วหัวแม่เท้า (monoarticular หรือ oligoarticular)', weight: 2 },
        ]
      },
      {
        id: 'chars',
        title: 'Characteristics of Symptomatic Episode(s)',
        hint: '1 ลักษณะ = 1, 2 ลักษณะ = 2, 3 ลักษณะ = 3',
        mode: 'checkbox',
        options: [
          { id: 'gc1', label: 'Erythema over affected joint', desc: 'ผิวหนังบริเวณข้อแดง', weight: 1 },
          { id: 'gc2', label: 'Cannot bear touch or pressure', desc: 'แตะหรือกดไม่ได้', weight: 1 },
          { id: 'gc3', label: 'Great difficulty with walking or inability to use joint', desc: 'เดินลำบากมากหรือใช้งานข้อไม่ได้', weight: 1 },
        ]
      },
      {
        id: 'timecourse',
        title: 'Time Course of Episode(s)',
        hint: 'Typical episode: สูงสุด <24 ชม. และหายใน ≤14 วัน (หายสนิทระหว่างรอบ)',
        mode: 'radio',
        options: [
          { id: 'gt1', label: 'One typical episode', desc: 'เคยมี 1 ครั้ง', weight: 1 },
          { id: 'gt2', label: 'Recurrent typical episodes', desc: 'เคยมี ≥2 ครั้ง', weight: 2 },
        ]
      },
      {
        id: 'tophus',
        title: 'Clinical Evidence of Tophus',
        hint: 'ตรวจพบก้อนผลึกกรดยูริกใต้ผิวหนัง',
        mode: 'checkbox',
        options: [{ id: 'gtop', label: 'Presence of clinical tophus', desc: 'ตำแหน่งที่พบบ่อย: ข้อ, ใบหู, olecranon bursa, นิ้ว, เอ็นร้อยหวาย', weight: 4 }]
      },
      {
        id: 'urate',
        title: 'Serum Urate (mg/dL)',
        hint: 'เลือกค่าสูงสุดที่ตรวจพบ (ควรตรวจห่างจาก flare >4 สัปดาห์)',
        mode: 'radio',
        options: [
          { id: 'gu_n4', label: '<4 mg/dL (<0.24 mmol/L)', desc: 'หัก 4 คะแนน', weight: -4 },
          { id: 'gu_4', label: '4–<6 mg/dL (0.24–<0.36 mmol/L)', desc: '0 คะแนน', weight: 0 },
          { id: 'gu_6', label: '6–<8 mg/dL (0.36–<0.48 mmol/L)', desc: '+2 คะแนน', weight: 2 },
          { id: 'gu_8', label: '8–<10 mg/dL (0.48–<0.60 mmol/L)', desc: '+3 คะแนน', weight: 3 },
          { id: 'gu_10', label: '≥10 mg/dL (≥0.60 mmol/L)', desc: '+4 คะแนน', weight: 4 },
        ]
      },
      {
        id: 'sf',
        title: 'Synovial Fluid Analysis (Negative Result)',
        hint: 'หากไม่พบผลึก MSU จากข้อที่กำลังอักเสบ',
        mode: 'checkbox',
        options: [{ id: 'gsf_neg', label: 'MSU negative on synovial fluid aspiration', desc: 'หัก 2 คะแนน (เฉพาะเมื่อเจาะตรวจโดยผู้ชำนาญ)', weight: -2 }]
      },
      {
        id: 'imaging',
        title: 'Imaging Evidence of Gout',
        hint: 'เลือกได้หลายข้อ',
        mode: 'checkbox',
        options: [
          { id: 'gimg_d', label: 'Ultrasound double-contour sign OR DECT urate deposition', desc: 'พบลักษณะจำเพาะของการเกาะผลึกยูเรต', weight: 4 },
          { id: 'gimg_x', label: 'Conventional radiograph: ≥1 gout-related erosion', desc: 'Punched-out erosion with overhanging edge (hands/feet)', weight: 4 },
        ]
      }
    ],
    pearl: 'ช่วง acute flare ค่า serum urate อาจลดต่ำลงชั่วคราวได้ อย่าด่วนตัดโรคเกาต์จากค่า SUA ปกติในช่วงปวดข้อเฉียบพลัน',
    reference: { text: 'Neogi T et al. Ann Rheum Dis. 2015;74(10):1789–1798.', url: 'https://doi.org/10.1136/annrheumdis-2015-208237' }
  },
  {
    id: 'ssc-2013',
    title: 'SSc — 2013 ACR/EULAR Classification Criteria',
    shortTitle: 'SSc (2013 ACR/EULAR)',
    disease: 'Systemic Sclerosis',
    category: 'ctd',
    year: 2013,
    type: 'classification',
    threshold: 9,
    maxScore: 28,
    summary: 'Sensitivity 91%, Specificity 92% — เน้นความแม่นยำในระยะเริ่มแรกและ limited cutaneous SSc',
    sufficiency: {
      id: 'ssc_prox',
      label: 'Skin thickening of fingers extending proximal to MCP joints (both hands)',
      desc: 'Sufficient criterion (9 คะแนนทันที) — ไม่รวม morphea หรือ eosinophilic fasciitis'
    },
    domains: [
      {
        id: 'fingers',
        title: 'Skin Thickening of the Fingers (นับสูงสุดข้อเดียว)',
        hint: 'ไม่นับหากมีเกณฑ์ proximal to MCP ด้านบนแล้ว',
        mode: 'radio',
        options: [
          { id: 'sf_puf', label: 'Puffy fingers', desc: 'นิ้วบวมตึง', weight: 2 },
          { id: 'sf_scl', label: 'Sclerodactyly', desc: 'ผิวหนังหนาตัว distal to MCP แต่ proximal to PIP', weight: 4 },
        ]
      },
      {
        id: 'tips',
        title: 'Fingertip Lesions (นับสูงสุดข้อเดียว)',
        hint: 'เฉพาะที่เกิดจาก ischemia ไม่ใช่ trauma',
        mode: 'radio',
        options: [
          { id: 'ft_ulc', label: 'Digital tip ulcers', desc: 'แผลปลายนิ้ว', weight: 2 },
          { id: 'ft_pit', label: 'Fingertip pitting scars', desc: 'รอยแผลเป็นบุ๋มที่ปลายนิ้ว', weight: 3 },
        ]
      },
      {
        id: 'clinical',
        title: 'Clinical & Vascular Features',
        hint: 'เลือกได้หลายข้อ',
        mode: 'checkbox',
        options: [
          { id: 'tel', label: 'Telangiectasia', desc: 'หลอดเลือดฝอยขยายชัดเจน (ใบหน้า, ริมฝีปาก, มือ)', weight: 2 },
          { id: 'nfc', label: 'Abnormal nailfold capillaries', desc: 'Enlarged capillaries และ/หรือ capillary loss', weight: 2 },
          { id: 'pah_ild', label: 'PAH and/or ILD', desc: 'มี PAH (RHC), ILD (HRCT/CXR), หรือทั้งคู่ นับสูงสุด 2 คะแนน', weight: 2 },
          { id: 'ray', label: "Raynaud's phenomenon", desc: 'อย่างน้อย 2 สี (pallor, cyanosis, erythema)', weight: 3 },
        ]
      },
      {
        id: 'ab',
        title: 'SSc-Related Autoantibodies (สูงสุด 3 คะแนน)',
        hint: 'anti-centromere, anti-topoisomerase I (Scl-70), หรือ anti-RNA polymerase III',
        mode: 'radio',
        options: [
          { id: 'ssc_ab', label: 'Positive SSc-specific autoantibody (≥1 ชนิด)', desc: 'Anti-centromere / Anti-Scl-70 / Anti-RNA pol III', weight: 3 },
        ]
      }
    ],
    pearl: 'เกณฑ์นี้ไม่ใช้กับผู้ป่วยที่ผิวหนังหนาเฉพาะส่วนอื่นโดยไม่เป็นบริเวณนิ้ว (SSc-like disorders เช่น nephrogenic systemic fibrosis, scleromyxedema)',
    reference: { text: 'van den Hoogen F et al. Ann Rheum Dis. 2013;72(11):1747–1755.', url: 'https://doi.org/10.1136/annrheumdis-2013-204424' }
  },
  {
    id: 'iim-2017',
    title: 'IIM — 2017 EULAR/ACR Myositis Classification Criteria',
    shortTitle: 'IIM / Myositis (2017)',
    disease: 'Idiopathic Inflammatory Myopathies',
    category: 'ctd',
    year: 2017,
    type: 'classification',
    engine: 'iim-2017',
    summary: 'คำนวณความน่าจะเป็นจริง (Logistic regression %) ทั้งแบบมีและไม่มีผลชิ้นเนื้อกล้ามเนื้อ',
    domains: [
      {
        id: 'age',
        title: 'Age of Onset of First Symptom',
        hint: 'เลือก 1 ข้อ',
        mode: 'radio',
        options: [
          { id: 'age_18', label: '18 to <40 years', desc: 'Without biopsy: +1.3 | With biopsy: +1.5', weight: 1.3, weightBx: 1.5 },
          { id: 'age_40', label: '≥40 years', desc: 'Without biopsy: +2.1 | With biopsy: +2.2', weight: 2.1, weightBx: 2.2 },
        ]
      },
      {
        id: 'weakness',
        title: 'Muscle Weakness',
        hint: 'เลือกได้หลายข้อ',
        mode: 'checkbox',
        options: [
          { id: 'wk_ue', label: 'Objective symmetric progressive weakness of proximal upper extremities', desc: '+0.7 (no bx) | +0.7 (bx)', weight: 0.7, weightBx: 0.7 },
          { id: 'wk_le', label: 'Objective symmetric progressive weakness of proximal lower extremities', desc: '+0.8 (no bx) | +0.5 (bx)', weight: 0.8, weightBx: 0.5 },
          { id: 'wk_neck', label: 'Neck flexors relatively weaker than neck extensors', desc: '+1.9 (no bx) | +1.6 (bx)', weight: 1.9, weightBx: 1.6 },
          { id: 'wk_leg', label: 'In legs, proximal muscles weaker than distal muscles', desc: '+0.9 (no bx) | +1.2 (bx)', weight: 0.9, weightBx: 1.2 },
        ]
      },
      {
        id: 'skin',
        title: 'Skin Manifestations',
        hint: 'ลักษณะผื่นจำเพาะของ DM',
        mode: 'checkbox',
        options: [
          { id: 'sk_hel', label: 'Heliotrope rash', desc: '+3.1 (no bx) | +3.2 (bx)', weight: 3.1, weightBx: 3.2 },
          { id: 'sk_gpap', label: "Gottron's papules", desc: '+2.1 (no bx) | +2.7 (bx)', weight: 2.1, weightBx: 2.7 },
          { id: 'sk_gsig', label: "Gottron's sign", desc: '+3.3 (no bx) | +3.7 (bx)', weight: 3.3, weightBx: 3.7 },
        ]
      },
      {
        id: 'other',
        title: 'Other Clinical & Laboratory Features',
        hint: 'เลือกได้หลายข้อ',
        mode: 'checkbox',
        options: [
          { id: 'dys', label: 'Dysphagia or esophageal dysmotility', desc: '+0.7 (no bx) | +0.6 (bx)', weight: 0.7, weightBx: 0.6 },
          { id: 'jo1', label: 'Anti-Jo-1 (anti-histidyl-tRNA synthetase) autoantibody', desc: '+3.9 (no bx) | +3.8 (bx)', weight: 3.9, weightBx: 3.8 },
          { id: 'ck', label: 'Elevated CK, LDH, AST, or ALT', desc: '+1.3 (no bx) | +1.4 (bx)', weight: 1.3, weightBx: 1.4 },
        ]
      },
      {
        id: 'biopsy',
        title: 'Muscle Biopsy Features (ใส่เฉพาะเมื่อมีผล biopsy)',
        hint: 'หากเลือกอย่างน้อย 1 ข้อ ระบบจะสลับใช้โมเดล "With Biopsy" อัตโนมัติ',
        mode: 'checkbox',
        options: [
          { id: 'bx_endo', label: 'Endomysial infiltration of mononuclear cells surrounding (not invading) myofibers', desc: '+1.7 (bx model)', weight: 0, weightBx: 1.7, isBiopsy: true },
          { id: 'bx_peri', label: 'Perimysial and/or perivascular infiltration of mononuclear cells', desc: '+1.2 (bx model)', weight: 0, weightBx: 1.2, isBiopsy: true },
          { id: 'bx_pfa', label: 'Perifascicular atrophy', desc: '+1.9 (bx model)', weight: 0, weightBx: 1.9, isBiopsy: true },
          { id: 'bx_rv', label: 'Rimmed vacuoles', desc: '+3.1 (bx model)', weight: 0, weightBx: 3.1, isBiopsy: true },
        ]
      }
    ],
    pearl: 'เกณฑ์นี้ไม่ได้รวม myositis-specific antibodies อื่นๆ นอกเหนือจาก anti-Jo-1 (เช่น anti-MDA5, anti-TIF1γ, anti-SRP, anti-HMGCR) หากสงสัยทางคลินิกควรส่งตรวจ myositis panel เพิ่มเติม',
    reference: { text: 'Lundberg IE et al. Ann Rheum Dis. 2017;76(12):1955–1964.', url: 'https://doi.org/10.1136/annrheumdis-2017-211468' }
  },
  {
    id: 'sjogren-2016',
    title: "Primary Sjögren's Disease — 2016 ACR/EULAR",
    shortTitle: "Sjögren's (2016 ACR/EULAR)",
    disease: "Sjögren's Disease",
    category: 'ctd',
    year: 2016,
    type: 'classification',
    threshold: 4,
    maxScore: 9,
    summary: 'สำหรับผู้ป่วยที่มีอาการตาแห้งหรือปากแห้ง (หรือสงสัยจาก ESSDAI ≥1) โดยไม่มีเกณฑ์คัดออก',
    exclusions: [
      'ประวัติฉายรังสีบริเวณศีรษะและลำคอ',
      'Active Hepatitis C infection (ยืนยันด้วย PCR)',
      'AIDS / HIV ระยะรุนแรง',
      'Sarcoidosis, Amyloidosis, GVHD หรือ IgG4-related disease'
    ],
    domains: [
      {
        id: 'items',
        title: 'Weighted Items (Threshold ≥4/9)',
        hint: 'เลือกทุกข้อที่ตรวจพบ',
        mode: 'checkbox',
        options: [
          { id: 'sj_bx', label: 'Labial salivary gland with focal lymphocytic sialadenitis (focus score ≥1 foci/4 mm²)', desc: 'ผลชิ้นเนื้อต่อมน้ำลายริมฝีปาก', weight: 3 },
          { id: 'sj_ssa', label: 'Anti-SSA/Ro positive', desc: 'Anti-SSB เดี่ยวๆ ไม่นับคะแนนในเกณฑ์ปี 2016', weight: 3 },
          { id: 'sj_oss', label: 'Ocular Staining Score ≥5 (or van Bijsterveld score ≥4) in ≥1 eye', desc: 'การย้อมกระจกตา/เยื่อบุตา', weight: 1 },
          { id: 'sj_sch', label: "Schirmer's test ≤5 mm/5 min in ≥1 eye", desc: 'ทดสอบปริมาณน้ำตา', weight: 1 },
          { id: 'sj_uws', label: 'Unstimulated whole saliva flow rate ≤0.1 mL/min', desc: 'ปริมาณน้ำลายขณะพัก', weight: 1 },
        ]
      }
    ],
    pearl: 'เกณฑ์นี้ใช้ได้แม้ผู้ป่วยไม่มีอาการแห้งชัดเจน หากมี systemic feature ที่เข้าได้กับ ESSDAI ≥1 domain',
    reference: { text: 'Shiboski CH et al. Ann Rheum Dis. 2017;76(1):9–16.', url: 'https://doi.org/10.1136/annrheumdis-2016-210571' }
  },
  {
    id: 'aps-2023',
    title: 'APS — 2023 ACR/EULAR Classification Criteria',
    shortTitle: 'APS (2023 ACR/EULAR)',
    disease: 'Antiphospholipid Syndrome',
    category: 'crystal',
    year: 2023,
    type: 'classification',
    engine: 'aps-2023',
    summary: 'เกณฑ์ใหม่ล่าสุด: ต้องได้ Clinical ≥3 คะแนน AND Laboratory ≥3 คะแนน (แยกกัน!)',
    entryGate: {
      label: 'มี ≥1 clinical criterion และ ≥1 ผล aPL บวกภายในระยะเวลา ≤3 ปี',
      desc: 'Entry criterion บังคับก่อนเริ่มคำนวณคะแนน 6 clinical + 2 lab domains'
    },
    domains: [
      {
        id: 'd1', group: 'clinical', title: 'D1. Macrovascular — Venous Thromboembolism (VTE)',
        hint: 'นับสูงสุดข้อเดียว', mode: 'radio',
        options: [
          { id: 'vte_hi', label: 'VTE with high-risk VTE profile', desc: 'มีปัจจัยเสี่ยงสูงชั่วคราว/ถาวร เช่น มะเร็ง, ผ่าตัดใหญ่', weight: 1 },
          { id: 'vte_no', label: 'VTE without high-risk VTE profile', desc: 'Unprovoked VTE', weight: 3 },
        ]
      },
      {
        id: 'd2', group: 'clinical', title: 'D2. Macrovascular — Arterial Thrombosis (AT)',
        hint: 'นับสูงสุดข้อเดียว', mode: 'radio',
        options: [
          { id: 'at_hi', label: 'AT with high-risk CVD profile', desc: 'มีปัจจัยเสี่ยงโรคหลอดเลือดหัวใจสูง', weight: 2 },
          { id: 'at_no', label: 'AT without high-risk CVD profile', desc: 'Stroke / MI / arterial thrombosis โดยไร้ CVD risk สูง', weight: 4 },
        ]
      },
      {
        id: 'd3', group: 'clinical', title: 'D3. Microvascular',
        hint: 'นับสูงสุดข้อเดียว', mode: 'radio',
        options: [
          { id: 'mv_s', label: 'Suspected microvascular involvement', desc: 'Livedo racemosa, livedoid vasculopathy, acute/chronic aPL nephropathy, pulmonary hemorrhage', weight: 2 },
          { id: 'mv_e', label: 'Established microvascular involvement', desc: 'ยืนยันด้วย biopsy / imaging จำเพาะ', weight: 5 },
        ]
      },
      {
        id: 'd4', group: 'clinical', title: 'D4. Obstetric',
        hint: 'นับสูงสุดข้อเดียว', mode: 'radio',
        options: [
          { id: 'ob_1', label: '≥3 consecutive prefetal (<10w) and/or early fetal (10w–15w6d) deaths', desc: '+1 คะแนน', weight: 1 },
          { id: 'ob_2', label: 'Fetal death (16w–33w6d) without severe PEC/PI', desc: '+1 คะแนน', weight: 1 },
          { id: 'ob_3', label: 'PEC with severe features OR PI with severe features (<34w)', desc: '+3 คะแนน', weight: 3 },
          { id: 'ob_4', label: 'PEC AND PI with severe features (<34w)', desc: '+4 คะแนน', weight: 4 },
        ]
      },
      {
        id: 'd5', group: 'clinical', title: 'D5. Cardiac Valve',
        hint: 'นับสูงสุดข้อเดียว', mode: 'radio',
        options: [
          { id: 'cv_t', label: 'Valve thickening', desc: 'ไม่มีสาเหตุอื่น', weight: 2 },
          { id: 'cv_v', label: 'Valve vegetation', desc: 'Libman-Sacks vegetation', weight: 4 },
        ]
      },
      {
        id: 'd6', group: 'clinical', title: 'D6. Hematologic',
        hint: 'ไม่นับสาเหตุอื่น', mode: 'radio',
        options: [{ id: 'hem_t', label: 'Thrombocytopenia (lowest 20,000–130,000 /µL)', desc: 'ที่ไม่มีสาเหตุอื่นอธิบายได้', weight: 2 }]
      },
      {
        id: 'd7', group: 'lab', title: 'D7. Lupus Anticoagulant (LA)',
        hint: 'ตรวจด้วย coagulation assay', mode: 'radio',
        options: [
          { id: 'la_1', label: 'Positive LA (single — once)', desc: '+1 คะแนน', weight: 1 },
          { id: 'la_p', label: 'Positive LA (persistent ≥12 wks apart)', desc: '+5 คะแนน', weight: 5 },
        ]
      },
      {
        id: 'd8', group: 'lab', title: 'D8. aCL / Anti-β2GPI (ELISA, persistent ≥12 wks)',
        hint: 'นับสูงสุดข้อเดียว (Moderate: 40–79 U, High: ≥80 U)', mode: 'radio',
        options: [
          { id: 'el_m', label: 'Moderate or high IgM (aCL and/or anti-β2GPI)', desc: '+1 คะแนน', weight: 1 },
          { id: 'el_mg1', label: 'Moderate IgG (aCL OR anti-β2GPI)', desc: '+4 คะแนน', weight: 4 },
          { id: 'el_mg2', label: 'Moderate IgG (aCL AND anti-β2GPI)', desc: '+5 คะแนน', weight: 5 },
          { id: 'el_hg1', label: 'High IgG (aCL OR anti-β2GPI)', desc: '+5 คะแนน', weight: 5 },
          { id: 'el_hg2', label: 'High IgG (aCL AND anti-β2GPI)', desc: '+7 คะแนน', weight: 7 },
        ]
      }
    ],
    pearl: 'จุดเปลี่ยนสำคัญของปี 2023: ลดน้ำหนักของ isolated IgM และ early recurrent pregnancy loss ทำให้ Specificity เพิ่มเป็น 99% แต่ผู้ป่วยที่มี obstetric APS ชัดเจนอาจไม่ผ่านเกณฑ์วิจัยได้ — ยังต้องดูแลรักษาตามคลินิก!',
    reference: { text: 'Barbhaiya M et al. Ann Rheum Dis. 2023;82(10):1258–1270.', url: 'https://doi.org/10.1136/ard-2023-224609' }
  },
  {
    id: 'gpa-2022',
    title: 'GPA — 2022 ACR/EULAR Classification Criteria',
    shortTitle: 'GPA (2022 ACR/EULAR)',
    disease: 'Granulomatosis with Polyangiitis',
    category: 'vasculitis',
    year: 2022,
    type: 'classification',
    threshold: 5,
    maxScore: 17,
    summary: 'ใช้หลังยืนยัน small- หรือ medium-vessel vasculitis และตัด mimic แล้ว — เกณฑ์ ≥5 คะแนน',
    entryGate: {
      label: 'ยืนยันการวินิจฉัย small- or medium-vessel vasculitis แล้ว และตัดโรคเลียนแบบ (mimics) ออกแล้ว',
      desc: 'หมายเหตุ: เกณฑ์ปี 2022 ไม่ได้ใช้เพื่อวินิจฉัยเริ่มต้น แต่ใช้เพื่อจำแนกชนิด AAV'
    },
    domains: [
      {
        id: 'clin', title: 'Clinical Criteria', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'gpa_nasal', label: 'Nasal involvement', desc: 'Bloody discharge, ulcers, crusting, congestion, septal defect/perforation', weight: 3 },
          { id: 'gpa_cart', label: 'Cartilaginous involvement', desc: 'หู/จมูกอักเสบ, hoarseness, stridor, endobronchial, saddle nose', weight: 2 },
          { id: 'gpa_hear', label: 'Conductive or sensorineural hearing loss', desc: 'สูญเสียการได้ยิน', weight: 1 },
        ]
      },
      {
        id: 'lab', title: 'Laboratory, Imaging & Biopsy Criteria', hint: 'มีข้อที่มีคะแนนติดลบ', mode: 'checkbox',
        options: [
          { id: 'gpa_pr3', label: 'Positive c-ANCA or anti-PR3 antibody', desc: '+5 คะแนน', weight: 5 },
          { id: 'gpa_pulm', label: 'Pulmonary nodules, mass, or cavitation on chest imaging', desc: '+2 คะแนน', weight: 2 },
          { id: 'gpa_gran', label: 'Granuloma / granulomatous inflammation / giant cells on biopsy', desc: '+2 คะแนน', weight: 2 },
          { id: 'gpa_sinus', label: 'Inflammation, consolidation, or effusion of nasal/paranasal sinuses or mastoiditis on imaging', desc: '+1 คะแนน', weight: 1 },
          { id: 'gpa_pauci', label: 'Pauci-immune glomerulonephritis on biopsy', desc: '+1 คะแนน', weight: 1 },
          { id: 'gpa_mpo', label: 'Positive p-ANCA or anti-MPO antibody', desc: 'หัก 1 คะแนน', weight: -1 },
          { id: 'gpa_eos', label: 'Blood eosinophil count ≥1 × 10⁹/L', desc: 'หัก 4 คะแนน', weight: -4 },
        ]
      }
    ],
    pearl: 'จะสังเกตได้ว่า c-ANCA/anti-PR3 เพียงข้อเดียวได้ +5 คะแนน แต่ต้องไม่มี eosinophilia สูง (≥1×10⁹/L ซึ่งหัก -4)',
    reference: { text: 'Robson JC et al. Ann Rheum Dis. 2022;81(3):315–320.', url: 'https://doi.org/10.1136/annrheumdis-2021-221795' }
  },
  {
    id: 'mpa-2022',
    title: 'MPA — 2022 ACR/EULAR Classification Criteria',
    shortTitle: 'MPA (2022 ACR/EULAR)',
    disease: 'Microscopic Polyangiitis',
    category: 'vasculitis',
    year: 2022,
    type: 'classification',
    threshold: 5,
    maxScore: 14,
    summary: 'ใช้หลังยืนยัน small- หรือ medium-vessel vasculitis แล้ว — เกณฑ์ ≥5 คะแนน',
    entryGate: {
      label: 'ยืนยัน small- or medium-vessel vasculitis และตัดโรคเลียนแบบออกแล้ว',
      desc: 'ใช้จำแนกชนิด AAV'
    },
    domains: [
      {
        id: 'items', title: 'Clinical, Lab, Imaging & Biopsy', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'mpa_mpo', label: 'Positive p-ANCA or anti-MPO antibody', desc: '+6 คะแนน', weight: 6 },
          { id: 'mpa_pauci', label: 'Pauci-immune glomerulonephritis on biopsy', desc: '+3 คะแนน', weight: 3 },
          { id: 'mpa_ild', label: 'Fibrosis or ILD on chest imaging', desc: '+3 คะแนน', weight: 3 },
          { id: 'mpa_nasal', label: 'Nasal involvement', desc: 'หัก 3 คะแนน', weight: -3 },
          { id: 'mpa_pr3', label: 'Positive c-ANCA or anti-PR3 antibody', desc: 'หัก 1 คะแนน', weight: -1 },
          { id: 'mpa_eos', label: 'Blood eosinophil count ≥1 × 10⁹/L', desc: 'หัก 4 คะแนน', weight: -4 },
        ]
      }
    ],
    pearl: 'MPA สัมพันธ์สูงกับ anti-MPO และ ILD โดยมักไม่มี granulomatous ENT involvement',
    reference: { text: 'Suppiah R et al. Ann Rheum Dis. 2022;81(3):321–326.', url: 'https://doi.org/10.1136/annrheumdis-2021-221796' }
  },
  {
    id: 'egpa-2022',
    title: 'EGPA — 2022 ACR/EULAR Classification Criteria',
    shortTitle: 'EGPA (2022 ACR/EULAR)',
    disease: 'Eosinophilic Granulomatosis with Polyangiitis',
    category: 'vasculitis',
    year: 2022,
    type: 'classification',
    threshold: 6,
    maxScore: 15,
    summary: 'ใช้หลังยืนยัน small- หรือ medium-vessel vasculitis แล้ว — เกณฑ์ ≥6 คะแนน',
    entryGate: {
      label: 'ยืนยัน small- or medium-vessel vasculitis และตัดโรคเลียนแบบออกแล้ว',
      desc: 'ใช้จำแนกชนิด AAV'
    },
    domains: [
      {
        id: 'items', title: 'Clinical, Lab & Biopsy Criteria', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'eg_eos', label: 'Maximum blood eosinophil count ≥1 × 10⁹/L', desc: '+5 คะแนน', weight: 5 },
          { id: 'eg_ast', label: 'Obstructive airway disease', desc: '+3 คะแนน', weight: 3 },
          { id: 'eg_pol', label: 'Nasal polyps', desc: '+3 คะแนน', weight: 3 },
          { id: 'eg_bx', label: 'Extravascular eosinophil-predominant inflammation on biopsy', desc: '+2 คะแนน', weight: 2 },
          { id: 'eg_mn', label: 'Mononeuritis multiplex / motor neuropathy', desc: '+1 คะแนน', weight: 1 },
          { id: 'eg_hem', label: 'Hematuria', desc: 'หัก 1 คะแนน', weight: -1 },
          { id: 'eg_pr3', label: 'Positive c-ANCA or anti-PR3 antibody', desc: 'หัก 3 คะแนน', weight: -3 },
        ]
      }
    ],
    pearl: 'ผู้ป่วย EGPA จำนวนมาก (~60%) มีผล ANCA ลบ ดังนั้นการวินิจฉัยจึงอาศัย eosinophilia, asthma, nasal polyps และ biopsy ร่วมกัน',
    reference: { text: 'Grayson PC et al. Ann Rheum Dis. 2022;81(3):309–314.', url: 'https://doi.org/10.1136/annrheumdis-2021-221794' }
  },
  {
    id: 'gca-2022',
    title: 'GCA — 2022 ACR/EULAR Classification Criteria',
    shortTitle: 'GCA (2022 ACR/EULAR)',
    disease: 'Giant Cell Arteritis',
    category: 'vasculitis',
    year: 2022,
    type: 'classification',
    threshold: 6,
    maxScore: 28,
    summary: 'ต้องอายุ ≥50 ปีขณะวินิจฉัย + ยืนยัน vasculitis แล้ว — เกณฑ์ ≥6 คะแนน',
    entryGate: {
      label: 'อายุ ≥50 ปี ขณะวินิจฉัย และยืนยัน medium- หรือ large-vessel vasculitis แล้ว',
      desc: 'Entry requirement บังคับ'
    },
    domains: [
      {
        id: 'clin', title: 'Clinical Criteria', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'gc_ms', label: 'Morning stiffness in shoulders/neck', desc: '+2 คะแนน', weight: 2 },
          { id: 'gc_vis', label: 'Sudden visual loss', desc: '+3 คะแนน', weight: 3 },
          { id: 'gc_jaw', label: 'Jaw or tongue claudication', desc: '+2 คะแนน', weight: 2 },
          { id: 'gc_head', label: 'New temporal headache', desc: '+2 คะแนน', weight: 2 },
          { id: 'gc_scalp', label: 'Scalp tenderness', desc: '+2 คะแนน', weight: 2 },
          { id: 'gc_exam', label: 'Abnormal temporal artery examination', desc: '+2 คะแนน', weight: 2 },
        ]
      },
      {
        id: 'lab', title: 'Laboratory, Imaging & Biopsy', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'gc_esr', label: 'Maximum ESR ≥50 mm/h OR maximum CRP ≥10 mg/L', desc: '+3 คะแนน', weight: 3 },
          { id: 'gc_tab', label: 'Positive temporal artery biopsy OR halo sign on TA ultrasound', desc: '+5 คะแนน', weight: 5 },
          { id: 'gc_ax', label: 'Bilateral axillary artery involvement (imaging)', desc: '+2 คะแนน', weight: 2 },
          { id: 'gc_pet', label: 'FDG-PET activity throughout the aorta', desc: '+2 คะแนน', weight: 2 },
        ]
      }
    ],
    pearl: 'หากสงสัย GCA ร่วมกับอาการทางตา (amaurosis fugax / acute vision loss) ต้องเริ่ม high-dose glucocorticoid ทันที ห้ามรอผล biopsy หรือ imaging',
    reference: { text: 'Ponte C et al. Ann Rheum Dis. 2022;81(12):1647–1653.', url: 'https://doi.org/10.1136/ard-2022-223480' }
  },
  {
    id: 'tak-2022',
    title: 'Takayasu Arteritis — 2022 ACR/EULAR Criteria',
    shortTitle: 'Takayasu (2022 ACR/EULAR)',
    disease: 'Takayasu Arteritis',
    category: 'vasculitis',
    year: 2022,
    type: 'classification',
    threshold: 5,
    maxScore: 22,
    summary: 'อายุ ≤60 ปีขณะวินิจฉัย + พบหลักฐาน vasculitis จากภาพถ่ายรังสี — เกณฑ์ ≥5 คะแนน',
    entryGate: {
      label: 'อายุ ≤60 ปี และมีหลักฐาน vasculitis บน imaging (CTA/MRA/US/PET/angiography)',
      desc: 'Entry requirement บังคับ'
    },
    domains: [
      {
        id: 'clin', title: 'Clinical Criteria', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'tk_sex', label: 'Female sex', desc: '+1 คะแนน', weight: 1 },
          { id: 'tk_ang', label: 'Angina or ischemic cardiac pain', desc: '+2 คะแนน', weight: 2 },
          { id: 'tk_cl', label: 'Arm or leg claudication', desc: '+2 คะแนน', weight: 2 },
          { id: 'tk_bruit', label: 'Vascular bruit', desc: '+2 คะแนน', weight: 2 },
          { id: 'tk_pulse', label: 'Reduced pulse in upper extremity', desc: '+2 คะแนน', weight: 2 },
          { id: 'tk_car', label: 'Carotid artery abnormality (tenderness/reduced pulse)', desc: '+2 คะแนน', weight: 2 },
          { id: 'tk_bp', label: 'Systolic BP difference in arms ≥20 mmHg', desc: '+1 คะแนน', weight: 1 },
        ]
      },
      {
        id: 'territories', title: 'Imaging: Number of Affected Arterial Territories (เลือกข้อเดียว)', hint: 'Aorta / major branches', mode: 'radio',
        options: [
          { id: 'tk_n1', label: '1 affected arterial territory', desc: '+1 คะแนน', weight: 1 },
          { id: 'tk_n2', label: '2 affected arterial territories', desc: '+2 คะแนน', weight: 2 },
          { id: 'tk_n3', label: '≥3 affected arterial territories', desc: '+3 คะแนน', weight: 3 },
        ]
      },
      {
        id: 'img', title: 'Imaging: Additional Features', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'tk_sym', label: 'Symmetric involvement of paired arteries', desc: '+1 คะแนน', weight: 1 },
          { id: 'tk_abd', label: 'Abdominal aorta + renal/mesenteric involvement', desc: '+3 คะแนน', weight: 3 },
        ]
      }
    ],
    pearl: 'วัดความดันโลหิตแขนทั้งสองข้างเสมอในผู้ป่วยอายุน้อยที่มี HT, fever of unknown origin หรือ absent pulse',
    reference: { text: 'Grayson PC et al. Ann Rheum Dis. 2022;81(12):1654–1660.', url: 'https://doi.org/10.1136/ard-2022-223482' }
  },
  {
    id: 'pmr-2012',
    title: 'PMR — 2012 EULAR/ACR Provisional Criteria',
    shortTitle: 'PMR (2012 EULAR/ACR)',
    disease: 'Polymyalgia Rheumatica',
    category: 'vasculitis',
    year: 2012,
    type: 'classification',
    engine: 'pmr-2012',
    summary: 'Clinical-only ≥4/6 หรือ Clinical + Ultrasound ≥5/8 (อายุ ≥50 + ปวดไหล่สองข้าง + ESR/CRP สูง)',
    entryGate: {
      label: 'อายุ ≥50 ปี + ปวดไหล่สองข้าง (bilateral shoulder aching) + CRP และ/หรือ ESR สูง',
      desc: 'ต้องไม่มีคำอธิบายอื่นที่ดีกว่า (เช่น RA, GCA, malignancy, infection)'
    },
    domains: [
      {
        id: 'clin', title: 'Clinical Criteria (Max 6 pts)', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'pmr_ms', label: 'Morning stiffness duration >45 min', desc: '+2 คะแนน', weight: 2 },
          { id: 'pmr_hip', label: 'Hip pain or limited range of motion', desc: '+1 คะแนน', weight: 1 },
          { id: 'pmr_ser', label: 'Absence of RF and ACPA', desc: '+2 คะแนน', weight: 2 },
          { id: 'pmr_per', label: 'Absence of other joint involvement', desc: '+1 คะแนน', weight: 1 },
        ]
      },
      {
        id: 'us', title: 'Optional Ultrasound Criteria (+2 pts max)', hint: 'หากใช้ US ตัดที่ ≥5/8 คะแนน', mode: 'checkbox',
        options: [
          { id: 'pmr_u1', label: '≥1 shoulder with subdeltoid bursitis / biceps tenosynovitis / GH synovitis AND ≥1 hip with synovitis / trochanteric bursitis', desc: '+1 คะแนน', weight: 1, isUS: true },
          { id: 'pmr_u2', label: 'Both shoulders with subdeltoid bursitis, biceps tenosynovitis, or GH synovitis', desc: '+1 คะแนน', weight: 1, isUS: true },
        ]
      }
    ],
    pearl: 'ประเมินหาอาการ GCA (ปวดขมับ, jaw claudication, การมองเห็นผิดปกติ) ในผู้ป่วย PMR ทุกราย เพราะพบร่วมกันได้ราว 15–20%',
    reference: { text: 'Dasgupta B et al. Ann Rheum Dis. 2012;71(4):484–492.', url: 'https://doi.org/10.1136/annrheumdis-2011-200329' }
  },
  {
    id: 'aosd-yamaguchi',
    title: "AOSD — Yamaguchi Classification Criteria (1992)",
    shortTitle: 'AOSD (Yamaguchi)',
    disease: "Adult-Onset Still's Disease",
    category: 'crystal',
    year: 1992,
    type: 'classification',
    engine: 'yamaguchi',
    summary: 'ต้องครบ ≥5 ข้อ โดยมี Major criteria อย่างน้อย 2 ข้อ และไม่มีโรคในกลุ่ม Exclusions',
    exclusions: [
      'Infections (โดยเฉพาะ sepsis และ infectious mononucleosis)',
      'Malignancies (โดยเฉพาะ lymphoma)',
      'Other rheumatic diseases (เช่น PAN, rheumatoid vasculitis)'
    ],
    domains: [
      {
        id: 'major', title: 'Major Criteria (ต้องมี ≥2 ข้อ)', hint: 'ข้อละ 1 คะแนน', mode: 'checkbox',
        options: [
          { id: 'ym_fev', label: 'Fever ≥39°C lasting ≥1 week', desc: 'ไข้สูง quotidian pattern', weight: 1, isMajor: true },
          { id: 'ym_art', label: 'Arthralgia or arthritis lasting ≥2 weeks', desc: 'ปวดข้อหรือข้ออักเสบ', weight: 1, isMajor: true },
          { id: 'ym_rash', label: 'Typical salmon-pink evanescent rash', desc: 'ผื่นสีชมพูแซลมอน มักขึ้นช่วงไข้สูง', weight: 1, isMajor: true },
          { id: 'ym_wbc', label: 'Leukocytosis ≥10,000 /µL with ≥80% granulocytes', desc: 'เม็ดเลือดขาวสูงเด่น neutrophil', weight: 1, isMajor: true },
        ]
      },
      {
        id: 'minor', title: 'Minor Criteria', hint: 'ข้อละ 1 คะแนน', mode: 'checkbox',
        options: [
          { id: 'yn_sor', label: 'Sore throat', desc: 'เจ็บคอ (มักเกิดก่อนหรือพร้อมไข้)', weight: 1 },
          { id: 'yn_ln', label: 'Lymphadenopathy and/or splenomegaly', desc: 'ต่อมน้ำเหลืองโตหรือม้ามโต', weight: 1 },
          { id: 'yn_lft', label: 'Abnormal LFTs (AST/ALT/LDH)', desc: 'ที่ไม่ได้เกิดจากยาหรือสาเหตุอื่น', weight: 1 },
          { id: 'yn_neg', label: 'Negative ANA and Negative RF', desc: 'ผลลบทั้งคู่', weight: 1 },
        ]
      }
    ],
    pearl: 'AOSD เป็น diagnosis of exclusion — ระวัง HLH/MAS (hyperferritinemia >3,000–10,000, cytopenia, hypertriglyceridemia, hypofibrinogenemia)',
    reference: { text: 'Yamaguchi M et al. J Rheumatol. 1992;19(3):424–430.', url: 'https://pubmed.ncbi.nlm.nih.gov/1578458/' }
  },
  {
    id: 'fm-2016',
    title: 'Fibromyalgia — 2016 ACR Revised Diagnostic Criteria',
    shortTitle: 'Fibromyalgia (2016 ACR)',
    disease: 'Fibromyalgia',
    category: 'crystal',
    year: 2016,
    type: 'diagnostic',
    engine: 'fm-2016',
    summary: 'ใช้ WPI (0–19) + SSS (0–12) + Generalized pain (≥4/5 regions) ≥3 เดือน',
    domains: [
      {
        id: 'regions', title: 'Widespread Pain Index (WPI) — 19 จุด (เลือกทุกจุดที่ปวดใน 7 วัน)', hint: 'ต้องมี generalized pain อย่างน้อย 4 ใน 5 โซน (ไม่นับกราม อก ท้อง)', mode: 'checkbox',
        options: [
          { id: 'w1', label: 'Left upper region: Left jaw', desc: 'กรามซ้าย (ไม่นับเข้าโซน generalized)', weight: 1, region: null },
          { id: 'w2', label: 'Left shoulder girdle', desc: 'ไหล่ซ้าย', weight: 1, region: 'LU' },
          { id: 'w3', label: 'Left upper arm', desc: 'ต้นแขนซ้าย', weight: 1, region: 'LU' },
          { id: 'w4', label: 'Left lower arm', desc: 'ปลายแขนซ้าย', weight: 1, region: 'LU' },
          { id: 'w5', label: 'Right jaw', desc: 'กรามขวา (ไม่นับเข้าโซน generalized)', weight: 1, region: null },
          { id: 'w6', label: 'Right shoulder girdle', desc: 'ไหล่ขวา', weight: 1, region: 'RU' },
          { id: 'w7', label: 'Right upper arm', desc: 'ต้นแขนขวา', weight: 1, region: 'RU' },
          { id: 'w8', label: 'Right lower arm', desc: 'ปลายแขนขวา', weight: 1, region: 'RU' },
          { id: 'w9', label: 'Left hip (buttock/trochanter)', desc: 'สะโพก/ก้นซ้าย', weight: 1, region: 'LL' },
          { id: 'w10', label: 'Left upper leg', desc: 'ต้นขาซ้าย', weight: 1, region: 'LL' },
          { id: 'w11', label: 'Left lower leg', desc: 'ขาส่วนล่างซ้าย', weight: 1, region: 'LL' },
          { id: 'w12', label: 'Right hip (buttock/trochanter)', desc: 'สะโพก/ก้นขวา', weight: 1, region: 'RL' },
          { id: 'w13', label: 'Right upper leg', desc: 'ต้นขาขวา', weight: 1, region: 'RL' },
          { id: 'w14', label: 'Right lower leg', desc: 'ขาส่วนล่างขวา', weight: 1, region: 'RL' },
          { id: 'w15', label: 'Neck', desc: 'คอ (Axial)', weight: 1, region: 'AX' },
          { id: 'w16', label: 'Upper back', desc: 'หลังส่วนบน (Axial)', weight: 1, region: 'AX' },
          { id: 'w17', label: 'Lower back', desc: 'หลังส่วนล่าง (Axial)', weight: 1, region: 'AX' },
          { id: 'w18', label: 'Chest', desc: 'หน้าอก (ไม่นับเข้าโซน generalized)', weight: 1, region: null },
          { id: 'w19', label: 'Abdomen', desc: 'ท้อง (ไม่นับเข้าโซน generalized)', weight: 1, region: null },
        ]
      },
      {
        id: 'sss_fat', title: 'SSS: Fatigue (อ่อนเพลีย)', hint: '0–3', mode: 'radio',
        options: [
          { id: 'sf0', label: 'No problem (0)', weight: 0 },
          { id: 'sf1', label: 'Slight or mild (1)', weight: 1 },
          { id: 'sf2', label: 'Moderate (2)', weight: 2 },
          { id: 'sf3', label: 'Severe, continuous (3)', weight: 3 },
        ]
      },
      {
        id: 'sss_slp', title: 'SSS: Waking Unrefreshed (ตื่นไม่สดชื่น)', hint: '0–3', mode: 'radio',
        options: [
          { id: 'ss0', label: 'No problem (0)', weight: 0 },
          { id: 'ss1', label: 'Slight or mild (1)', weight: 1 },
          { id: 'ss2', label: 'Moderate (2)', weight: 2 },
          { id: 'ss3', label: 'Severe, continuous (3)', weight: 3 },
        ]
      },
      {
        id: 'sss_cog', title: 'SSS: Cognitive Symptoms (สมาธิ/ความจำ)', hint: '0–3', mode: 'radio',
        options: [
          { id: 'sc0', label: 'No problem (0)', weight: 0 },
          { id: 'sc1', label: 'Slight or mild (1)', weight: 1 },
          { id: 'sc2', label: 'Moderate (2)', weight: 2 },
          { id: 'sc3', label: 'Severe, continuous (3)', weight: 3 },
        ]
      },
      {
        id: 'sss_som', title: 'SSS: Somatic Symptoms (ใน 6 เดือนที่ผ่านมา)', hint: 'เลือกข้อที่พบบ่อย (สูงสุด 3)', mode: 'checkbox',
        options: [
          { id: 'sm_hd', label: 'Headaches', desc: '+1', weight: 1 },
          { id: 'sm_ab', label: 'Pain or cramps in lower abdomen', desc: '+1', weight: 1 },
          { id: 'sm_dp', label: 'Depression', desc: '+1', weight: 1 },
        ]
      },
      {
        id: 'dur', title: 'Duration', hint: 'ต้องมีอาการสม่ำเสมอ ≥3 เดือน', mode: 'checkbox',
        options: [{ id: 'fm_dur', label: 'Symptoms present at a similar level for ≥3 months', desc: 'เกณฑ์บังคับ', weight: 0 }]
      }
    ],
    pearl: 'การวินิจฉัย Fibromyalgia ไม่ได้ตัดโรคทางรูมาโตฯ อื่นออก — สามารถพบร่วมกับ RA, SLE หรือ SpA ได้ (secondary/concomitant fibromyalgia)!',
    reference: { text: 'Wolfe F et al. Semin Arthritis Rheum. 2016;46(3):319–329.', url: 'https://doi.org/10.1016/j.semarthrit.2016.08.012' }
  },
  {
    id: 'mny-1984',
    title: 'Ankylosing Spondylitis — Modified New York Criteria (1984)',
    shortTitle: 'AS (Modified New York 1984)',
    disease: 'Radiographic axSpA / AS',
    category: 'arthritis',
    year: 1984,
    type: 'classification',
    engine: 'mny-1984',
    summary: 'Definite AS: ต้องมี Radiographic sacroiliitis (bilateral ≥grade 2 หรือ unilateral grade 3–4) + ≥1 clinical criterion',
    domains: [
      {
        id: 'radio', title: 'Radiographic Criterion (บังคับสำหรับ Definite AS)', hint: 'X-ray SI joints', mode: 'radio',
        options: [
          { id: 'mny_bi2', label: 'Bilateral sacroiliitis grade ≥2', desc: 'ข้อ SI ทั้ง 2 ข้างพบ Grade 2–4', weight: 1 },
          { id: 'mny_uni3', label: 'Unilateral sacroiliitis grade 3–4', desc: 'ข้อ SI ข้างใดข้างหนึ่งพบ Grade 3 หรือ 4', weight: 1 },
        ]
      },
      {
        id: 'clin', title: 'Clinical Criteria (เลือกทุกข้อที่พบ)', hint: 'ต้องมี ≥1 ข้อร่วมกับเกณฑ์ภาพรังสี (หรือ 3 ข้อสำหรับ Probable AS)', mode: 'checkbox',
        options: [
          { id: 'mny_c1', label: 'Low back pain and stiffness >3 months (improves with exercise, NOT relieved by rest)', desc: 'ปวดหลังลักษณะอักเสบ', weight: 1 },
          { id: 'mny_c2', label: 'Limitation of lumbar spine motion (sagittal AND frontal planes)', desc: 'Modified Schober <5 cm และจำกัดการเอียงข้าง', weight: 1 },
          { id: 'mny_c3', label: 'Limitation of chest expansion (relative to normal for age/sex)', desc: 'มักใช้ค่า <2.5 cm ที่ ICS ที่ 4', weight: 1 },
        ]
      }
    ],
    pearl: 'ผู้ป่วยระยะแรกที่ X-ray SI ยังปกติ (<grade 2) อาจเข้าได้กับ non-radiographic axSpA — ใช้เกณฑ์ ASAS 2009 ร่วมกับ MRI SI joint แทน',
    reference: { text: 'van der Linden S et al. Arthritis Rheum. 1984;27(4):361–368.', url: 'https://doi.org/10.1002/art.1780270401' }
  },
  {
    id: 'icbd-2014',
    title: "Behçet's Disease — ICBD 2014 International Criteria",
    shortTitle: "Behçet's (ICBD 2014)",
    disease: "Behçet's Disease",
    category: 'vasculitis',
    year: 2014,
    type: 'classification',
    threshold: 4,
    maxScore: 10,
    summary: 'Sensitivity 94.8%, Specificity 90.5% — คะแนน ≥4 จำแนกเป็น Behçet’s disease (pathergy เป็น optional)',
    domains: [
      {
        id: 'icbd_major', title: 'Major Organ Manifestations (+2 pts each)', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'bh_eye', label: 'Ocular lesions', desc: 'Anterior/posterior uveitis หรือ retinal vasculitis', weight: 2 },
          { id: 'bh_gen', label: 'Genital aphthosis', desc: 'แผลที่อวัยวะเพศ (มักทิ้งรอยแผลเป็น)', weight: 2 },
          { id: 'bh_oral', label: 'Oral aphthosis', desc: 'แผลร้อนในที่ปากกำเริบซ้ำ', weight: 2 },
        ]
      },
      {
        id: 'icbd_minor', title: 'Additional Manifestations (+1 pt each)', hint: 'เลือกทุกข้อที่พบ', mode: 'checkbox',
        options: [
          { id: 'bh_skin', label: 'Skin lesions', desc: 'Pseudofolliculitis, erythema nodosum, skin aphthosis', weight: 1 },
          { id: 'bh_neu', label: 'Neurological manifestations', desc: 'Parenchymal/non-parenchymal neuro-Behçet', weight: 1 },
          { id: 'bh_vas', label: 'Vascular manifestations', desc: 'Arterial thrombosis, large vein thrombosis, phlebitis, aneurysm', weight: 1 },
          { id: 'bh_pat', label: 'Positive pathergy test (optional)', desc: 'ตุ่มหนอง/papule >2 mm ที่ 24–48 ชม. หลังแทงเข็ม', weight: 1 },
        ]
      }
    ],
    pearl: 'ICBD 2014 ไม่บังคับว่าต้องมี oral ulcers เหมือนเกณฑ์ ISG 1990 ทำให้ตรวจจับ ocular/vascular Behçet ในระยะเริ่มต้นได้ดีขึ้น',
    reference: { text: 'International Team for the Revision of the ICBD. J Eur Acad Dermatol Venereol. 2014;28(3):338–347.', url: 'https://doi.org/10.1111/jdv.12107' }
  }
];

export function evaluateCriteria(crit, state) {
  // state = { entryMet: bool, sufficiencyMet: bool, exclusions: Set, selected: Set }
  const entryRequired = Boolean(crit.entryGate);
  const entryMet = !entryRequired || Boolean(state.entryMet);
  const hasExclusion = crit.exclusions && state.exclusions && state.exclusions.size > 0;

  if (hasExclusion) {
    return {
      scoreText: 'Excluded',
      unit: '',
      status: 'red',
      verdict: 'เข้าเกณฑ์คัดออก (Excluded)',
      detail: 'พบเงื่อนไข exclusion criteria จึงไม่เข้าเกณฑ์การจำแนกโรคนี้',
      progress: 0,
      domainScores: {},
      summaryLines: [`${crit.shortTitle}: EXCLUDED (${Array.from(state.exclusions).join(', ')})`]
    };
  }

  if (crit.sufficiency && state.sufficiencyMet && entryMet) {
    return {
      scoreText: 'Met',
      unit: 'Sufficient',
      status: 'green',
      verdict: 'Classified — ผ่านเกณฑ์ทันที (Sufficient Criterion)',
      detail: crit.sufficiency.label,
      progress: 100,
      domainScores: {},
      summaryLines: [
        `${crit.shortTitle}: CLASSIFIED (Sufficient criterion met)`,
        `- ${crit.sufficiency.label}`
      ]
    };
  }

  // Compute domain scores
  const domainScores = {};
  let total = 0;
  let clinicalTotal = 0;
  let labTotal = 0;

  for (const dom of crit.domains) {
    let ds = 0;
    for (const opt of dom.options) {
      if (state.selected.has(opt.id)) {
        ds += opt.weight;
      }
    }
    domainScores[dom.id] = ds;
    total += ds;
    if (dom.group === 'clinical') clinicalTotal += ds;
    if (dom.group === 'lab' || dom.group === 'immunologic') labTotal += ds;
  }

  if (!entryMet) {
    return {
      scoreText: String(total),
      unit: crit.maxScore ? `/ ${crit.maxScore}` : 'pts',
      status: 'amber',
      verdict: 'ยังไม่ผ่านเงื่อนไขเริ่มต้น (Entry Criterion Not Met)',
      detail: 'กรุณาติ๊กยืนยันเงื่อนไขเริ่มต้น (Entry gate) ด้านบนก่อนแปรผล',
      progress: 0,
      domainScores,
      summaryLines: [`${crit.shortTitle}: Entry criterion not met (raw score: ${total})`]
    };
  }

  // Special engines
  if (crit.engine === 'asas-axspa') {
    const hasImg = state.selected.has('sac_img');
    const hasHLA = state.selected.has('hla_pos');
    let featureCount = 0;
    const spaDom = crit.domains.find(d => d.id === 'spa_features');
    for (const opt of spaDom.options) {
      if (state.selected.has(opt.id)) featureCount++;
    }
    const imgArm = hasImg && (featureCount + (hasHLA ? 1 : 0)) >= 1;
    const clinArm = hasHLA && featureCount >= 2;
    const met = imgArm || clinArm;
    const armLabel = imgArm && clinArm ? 'Imaging + Clinical Arms' : imgArm ? 'Imaging Arm' : clinArm ? 'Clinical Arm' : 'ยังไม่ครบเกณฑ์';
    return {
      scoreText: `${featureCount}`,
      unit: 'SpA features',
      status: met ? 'green' : 'amber',
      verdict: met ? `Classified axSpA (${armLabel})` : 'ยังไม่ครบเกณฑ์ ASAS axSpA',
      detail: `Imaging arm: Sacroiliitis (${hasImg ? '✓' : '✗'}) + ≥1 feature (มี ${featureCount + (hasHLA ? 1 : 0)}) | Clinical arm: HLA-B27 (${hasHLA ? '✓' : '✗'}) + ≥2 features (มี ${featureCount})`,
      progress: met ? 100 : Math.min(85, featureCount * 35 + (hasImg || hasHLA ? 25 : 0)),
      domainScores,
      summaryLines: [
        `ASAS 2009 axSpA: ${met ? 'CLASSIFIED' : 'NOT MET'} (${armLabel})`,
        `Sacroiliitis on imaging: ${hasImg ? 'Yes' : 'No'} | HLA-B27: ${hasHLA ? 'Positive' : 'Negative'} | Other SpA features: ${featureCount}`
      ]
    };
  }

  if (crit.engine === 'iim-2017') {
    const biopsyDom = crit.domains.find(d => d.id === 'biopsy');
    const useBx = biopsyDom.options.some(o => state.selected.has(o.id));
    let raw = 0;
    for (const dom of crit.domains) {
      for (const opt of dom.options) {
        if (state.selected.has(opt.id)) {
          raw += useBx ? (opt.weightBx ?? opt.weight) : opt.weight;
        }
      }
      domainScores[dom.id] = dom.options.reduce((acc, o) => acc + (state.selected.has(o.id) ? (useBx ? (o.weightBx ?? o.weight) : o.weight) : 0), 0);
    }
    raw = Math.round(raw * 100) / 100;
    const offset = useBx ? 6.49 : 5.33;
    const prob = 1 / (1 + Math.exp(-(raw - offset)));
    const pct = Math.round(prob * 100);
    let status = 'amber';
    let verdict = `Possible / Unlikely IIM (${pct}%)`;
    if (pct >= 90) { status = 'green'; verdict = `Definite IIM (≥90%)`; }
    else if (pct >= 55) { status = 'teal'; verdict = `Probable IIM (55–89%)`; }
    else if (pct >= 50) { status = 'amber'; verdict = `Possible IIM (50–54%)`; }
    else { status = 'red'; verdict = `Unlikely IIM (<50%)`; }
    return {
      scoreText: `${pct}%`,
      unit: `Score ${raw.toFixed(1)}`,
      status,
      verdict,
      detail: `Model: ${useBx ? 'With Muscle Biopsy' : 'Without Muscle Biopsy'} | Cutoffs: Probable ≥55% (${useBx ? '6.7' : '5.5'}), Definite ≥90% (${useBx ? '8.7' : '7.5'})`,
      progress: pct,
      domainScores,
      summaryLines: [
        `EULAR/ACR 2017 IIM: ${verdict} — Probability ${pct}% (Total score: ${raw.toFixed(1)}, ${useBx ? 'with biopsy' : 'without biopsy'})`
      ]
    };
  }

  if (crit.engine === 'aps-2023') {
    const met = clinicalTotal >= 3 && labTotal >= 3;
    return {
      scoreText: `${clinicalTotal} / ${labTotal}`,
      unit: 'Clin / Lab',
      status: met ? 'green' : 'amber',
      verdict: met ? 'Classified APS (Clinical ≥3 & Lab ≥3)' : 'ยังไม่ครบเกณฑ์ APS 2023',
      detail: `Clinical domain: ${clinicalTotal}/≥3 (${clinicalTotal >= 3 ? '✓' : '✗'}) | Lab domain: ${labTotal}/≥3 (${labTotal >= 3 ? '✓' : '✗'})`,
      progress: Math.min(100, (Math.min(clinicalTotal, 3) + Math.min(labTotal, 3)) / 6 * 100),
      domainScores,
      summaryLines: [
        `ACR/EULAR 2023 APS: ${met ? 'CLASSIFIED' : 'NOT MET'} (Clinical: ${clinicalTotal} pts, Laboratory: ${labTotal} pts; require ≥3 each)`
      ]
    };
  }

  if (crit.engine === 'pmr-2012') {
    const hasUS = crit.domains.find(d => d.id === 'us').options.some(o => state.selected.has(o.id));
    const cutoff = hasUS ? 5 : 4;
    const maxP = hasUS ? 8 : 6;
    const met = total >= cutoff;
    return {
      scoreText: `${total}`,
      unit: `/ ${maxP} (${hasUS ? 'with US' : 'clinical'})`,
      status: met ? 'green' : 'amber',
      verdict: met ? `Classified PMR (≥${cutoff}/${maxP})` : `ยังไม่ครบเกณฑ์ (<${cutoff}/${maxP})`,
      detail: hasUS ? 'ใช้เกณฑ์ Clinical + Ultrasound (cutoff ≥5/8)' : 'ใช้เกณฑ์ Clinical only (cutoff ≥4/6)',
      progress: Math.min(100, (total / cutoff) * 100),
      domainScores,
      summaryLines: [`EULAR/ACR 2012 PMR: ${met ? 'CLASSIFIED' : 'NOT MET'} (${total}/${maxP} ${hasUS ? 'with US' : 'clinical only'})`]
    };
  }

  if (crit.engine === 'mny-1984') {
    const hasRadio = (domainScores.radio || 0) >= 1;
    const clinCount = domainScores.clin || 0;
    const definite = hasRadio && clinCount >= 1;
    const probable = !definite && ((hasRadio && clinCount === 0) || (!hasRadio && clinCount === 3));
    return {
      scoreText: definite ? 'Definite' : probable ? 'Probable' : 'Not Met',
      unit: `(${clinCount}/3 clin)`,
      status: definite ? 'green' : probable ? 'teal' : 'amber',
      verdict: definite ? 'Definite AS (mNY 1984 Met)' : probable ? 'Probable AS (ยังไม่ครบ Definite)' : 'ไม่ครบเกณฑ์ Modified New York',
      detail: `Radiographic SI joint: ${hasRadio ? '✓ ผ่าน' : '✗ ยังไม่ผ่าน'} | Clinical criteria: ${clinCount}/3`,
      progress: definite ? 100 : probable ? 65 : Math.min(45, clinCount * 15),
      domainScores,
      summaryLines: [`Modified New York 1984 AS: ${definite ? 'DEFINITE' : probable ? 'PROBABLE' : 'NOT MET'} (Radiographic=${hasRadio ? 'Yes' : 'No'}, Clinical=${clinCount}/3)`]
    };
  }

  if (crit.engine === 'yamaguchi') {
    const majorDom = crit.domains.find(d => d.id === 'major');
    const majorCount = majorDom.options.filter(o => state.selected.has(o.id)).length;
    const met = total >= 5 && majorCount >= 2;
    return {
      scoreText: `${total}`,
      unit: `(${majorCount} major)`,
      status: met ? 'green' : 'amber',
      verdict: met ? 'Met Yamaguchi Criteria (≥5, ≥2 Major)' : 'ยังไม่ครบเกณฑ์ Yamaguchi',
      detail: `รวม ${total}/≥5 ข้อ และ Major ${majorCount}/≥2 ข้อ (ต้องตัด infection, malignancy, rheumatic disease อื่นออก)`,
      progress: Math.min(100, (total / 5) * 100),
      domainScores,
      summaryLines: [`AOSD Yamaguchi Criteria: ${met ? 'MET' : 'NOT MET'} (Total ${total}/5+, Major ${majorCount}/2+)`]
    };
  }

  if (crit.engine === 'fm-2016') {
    const wpiDom = crit.domains.find(d => d.id === 'regions');
    const regions = new Set();
    let wpi = 0;
    for (const o of wpiDom.options) {
      if (state.selected.has(o.id)) {
        wpi++;
        if (o.region) regions.add(o.region);
      }
    }
    const sss = (domainScores.sss_fat || 0) + (domainScores.sss_slp || 0) + (domainScores.sss_cog || 0) + Math.min(3, domainScores.sss_som || 0);
    const durOk = state.selected.has('fm_dur');
    const genPain = regions.size >= 4;
    const scoreOk = (wpi >= 7 && sss >= 5) || (wpi >= 4 && wpi <= 6 && sss >= 9);
    const met = durOk && genPain && scoreOk;
    return {
      scoreText: `${wpi} / ${sss}`,
      unit: 'WPI / SSS',
      status: met ? 'green' : 'amber',
      verdict: met ? 'Met 2016 ACR Fibromyalgia Criteria' : 'ยังไม่ครบเกณฑ์ Fibromyalgia',
      detail: `WPI ${wpi} + SSS ${sss} (FS=${wpi + sss}/31) | Generalized pain: ${regions.size}/5 zones (${genPain ? '✓' : '✗'}) | ≥3 mo: ${durOk ? '✓' : '✗'}`,
      progress: Math.min(100, ((wpi + sss) / 12) * 100),
      domainScores,
      summaryLines: [`2016 ACR Fibromyalgia: ${met ? 'MET' : 'NOT MET'} (WPI=${wpi}, SSS=${sss}, FS=${wpi + sss}, regions=${regions.size}/5)`]
    };
  }

  // Standard weighted criteria
  if (crit.requireClinicalDomain && clinicalTotal === 0 && total >= crit.threshold) {
    return {
      scoreText: `${total}`,
      unit: `/ ${crit.maxScore || 'pts'}`,
      status: 'amber',
      verdict: 'ต้องมี Clinical criterion ≥1 ข้อ',
      detail: `คะแนนรวม ${total} แต่ยังไม่มีเกณฑ์ทางคลินิก (clinical domain = 0)`,
      progress: 80,
      domainScores,
      summaryLines: [`${crit.shortTitle}: NOT MET (requires ≥1 clinical criterion; score=${total})`]
    };
  }

  const met = total >= crit.threshold;
  const pct = Math.max(0, Math.min(100, (total / crit.threshold) * 100));
  return {
    scoreText: `${total}`,
    unit: crit.maxScore ? `/ ${crit.maxScore}` : 'pts',
    status: met ? 'green' : 'amber',
    verdict: met ? `Classified (${total} ≥ ${crit.threshold})` : `ยังไม่ครบเกณฑ์ (${total} < ${crit.threshold})`,
    detail: met
      ? `ผ่านเกณฑ์จำแนกโรคที่ระดับ ≥${crit.threshold} คะแนน`
      : `ขาดอีก ${crit.threshold - total} คะแนนเพื่อถึงเกณฑ์ ≥${crit.threshold}`,
    progress: pct,
    domainScores,
    summaryLines: [
      `${crit.shortTitle}: ${met ? 'CLASSIFIED' : 'NOT MET'} (Score: ${total}, threshold ≥${crit.threshold})`
    ]
  };
}
