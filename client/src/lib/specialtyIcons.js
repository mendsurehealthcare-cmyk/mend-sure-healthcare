// Maps a specialty name to a Material Symbols icon. Anything unmapped falls
// back to the generic medical icon, so new specialties added in Supabase
// still render sensibly.
const SPECIALTY_ICONS = {
  'Cardiac Surgery': 'cardiology',
  Cardiology: 'cardiology',
  Oncology: 'oncology',
  Neurosurgery: 'neurology',
  Neurology: 'neurology',
  Orthopedics: 'orthopedics',
  'Spine Surgery': 'waves',
  Transplant: 'biotech',
  'Bariatric Surgery': 'monitor_weight',
  Fertility: 'child_care',
  'IVF & Fertility': 'child_care',
  IVF: 'child_care',
  'Bone Marrow': 'bloodtype',
  Dental: 'dentistry',
  Gynecology: 'female',
  'Cosmetic Surgery': 'face',
  Pediatrics: 'child_care',
  Hematology: 'bloodtype',

  // Care categories used by the doctor directory.
  'Cardiac Care': 'cardiology',
  'Oncology Care': 'oncology',
  'Orthopaedic Care': 'orthopedics',
  Nephrology: 'nephrology',
  'Urology Care': 'nephrology',
  'Cosmetic Care': 'face',
  'Liver Transplant': 'gastroenterology',
  Gastroenterology: 'gastroenterology',
  'General Surgery': 'surgical',
  'ENT Care': 'hearing',
  'Pediatric Care': 'child_care',
  Ophthalmology: 'visibility',
  'Lung Care': 'pulmonology',
  Rheumatology: 'orthopedics',
  Gynaecology: 'female',
  'Peripheral Vascular': 'vital_signs',

  // Departments listed in the navbar menus and the search bar.
  'Cardiology and Cardiac Surgery': 'cardiology',
  'Paediatric Cardiology and Cardiac Surgery': 'cardiology',
  'Cosmetic and Plastic Surgery': 'face',
  'ENT Surgery': 'hearing',
  Pulmonology: 'pulmonology',
  Urology: 'nephrology',
  'Neurology and Neurosurgery': 'neurology',
  Haematology: 'bloodtype',
  'Oncology and Oncology Surgery': 'oncology',
  'Orthopedics and Joint Replacement': 'orthopedics',
  'Vascular Surgery': 'vital_signs',
  'Organ Transplant': 'biotech',
  'Eye Treatment and Surgery': 'visibility',
  'IVF and Infertility': 'child_care',
  'Gynaecology and Obstetrics': 'female',
  Dermatology: 'dermatology',
  Endocrinology: 'glucose',
  'Dental Treatment': 'dentistry',
  Hepatology: 'gastroenterology',
  'Pediatrics and Pediatric Surgery': 'child_care',
};

export function specialtyIcon(specialty) {
  return SPECIALTY_ICONS[specialty] || 'medical_services';
}
