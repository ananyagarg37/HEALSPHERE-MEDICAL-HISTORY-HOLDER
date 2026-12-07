import bcrypt from 'bcryptjs';
import {
  createEntryForUser,
  createShareForUser,
  createUser,
  findUserByEmail,
} from '../repositories/VaultRepo.js';

export const DEMO_EMAIL = 'aarav.sharma@healsphere.demo';
export const DEMO_PASSWORD = 'DemoPatient!2026';

export async function ensureDemoData() {
  const existing = await findUserByEmail(DEMO_EMAIL);
  if (existing) return existing.profile;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const demoProfile = await createUser({
    name: 'Aarav Sharma',
    email: DEMO_EMAIL,
    passwordHash,
    isDemoAccount: true,
    bloodGroup: 'O+',
    dateOfBirth: '1994-08-19',
    gender: 'Male',
    heightCm: '176',
    weightKg: '72',
    primaryPhysician: 'Dr. Kavita Rao (Internal Medicine)',
    confidential: {
      phone: '+91 98204 55190',
      address: 'Indiranagar, Bengaluru, Karnataka',
      insuranceProvider: 'Star Health Comprehensive',
      insuranceId: 'SH-IND-884210',
      emergencyContact: { name: 'Meera Sharma', relation: 'Spouse', phone: '+91 98204 55191' },
    },
  });

  const sampleEntries = [
    {
      category: 'allergy',
      status: 'active',
      recordDate: '2024-03-14',
      title: 'Penicillin & Amoxicillin (Beta-Lactam)',
      details: {
        severity: 'Severe',
        reaction: 'Acute hives, facial swelling, and bronchospasm within 20 mins',
        diagnosedBy: 'Dr. R. Kulkarni',
        facilityName: 'Manipal Hospital, Bengaluru',
        description: 'Avoid all penicillin-class antibiotics. Safe alternative used: Azithromycin.',
        privateNotes: 'Carry epinephrine auto-injector when travelling internationally.',
      },
    },
    {
      category: 'allergy',
      status: 'active',
      recordDate: '2023-11-02',
      title: 'Peanut & Tree Nut Sensitivity',
      details: {
        severity: 'Moderate',
        reaction: 'Oral itching, mild urticaria',
        diagnosedBy: 'Dr. S. Deshmukh',
        facilityName: 'Apollo Allergy Clinic',
        description: 'Confirmed via skin-prick IgE test. Avoid raw peanuts and cashew products.',
        privateNotes: 'Mild reaction treated with Cetirizine 10mg.',
      },
    },
    {
      category: 'history',
      status: 'resolved',
      recordDate: '2021-07-22',
      title: 'Laparoscopic Appendectomy',
      details: {
        severity: 'Routine',
        facilityName: 'Fortis Hospital, Bannerghatta',
        diagnosedBy: 'Dr. Vikram Menon (Surgery)',
        description: 'Uncomplicated laparoscopic removal of appendix. Full recovery in 14 days.',
        privateNotes: 'Discharge summary stored in home binder.',
      },
    },
    {
      category: 'history',
      status: 'ongoing',
      recordDate: '2025-01-10',
      title: 'Mild Seasonal Allergic Rhinitis',
      details: {
        severity: 'Mild',
        facilityName: 'City Care Wellness',
        diagnosedBy: 'Dr. Kavita Rao',
        description: 'Triggered during spring pollen season; well controlled with nasal spray.',
        privateNotes: 'Check pollen forecast before outdoor marathons.',
      },
    },
    {
      category: 'medication',
      status: 'active',
      recordDate: '2026-09-05',
      title: 'Vitamin D3 (Cholecalciferol) 2000 IU',
      details: {
        dosage: '2000 IU',
        frequency: 'Once daily after breakfast',
        prescribedBy: 'Dr. Kavita Rao',
        facilityName: 'City Care Wellness',
        description: 'Maintenance supplementation following low serum 25-OH Vitamin D.',
        privateNotes: 'Refill every 60 days.',
      },
    },
    {
      category: 'medication',
      status: 'active',
      recordDate: '2026-10-18',
      title: 'Montelukast + Levocetirizine (10mg/5mg)',
      details: {
        dosage: '1 tablet',
        frequency: 'Nightly as needed during pollen peaks',
        prescribedBy: 'Dr. Kavita Rao',
        facilityName: 'City Care Wellness',
        description: 'Prescribed for allergic rhinitis flare-ups.',
        privateNotes: 'Does not cause drowsiness when taken at bedtime.',
      },
    },
    {
      category: 'report',
      status: 'active',
      recordDate: '2026-11-12',
      title: 'Comprehensive Lipid & CBC Blood Panel',
      details: {
        facilityName: 'SRL Diagnostics, Indiranagar',
        diagnosedBy: 'Dr. Kavita Rao',
        reportFileName: 'CBC_Lipid_Nov2026.pdf',
        reportSummary:
          'Hemoglobin 14.8 g/dL, Fasting Glucose 91 mg/dL, LDL 96 mg/dL — all within normal reference range.',
        description: 'Annual preventive health checkup blood work.',
        privateNotes: 'Compare next year against Nov 2026 baseline.',
      },
    },
    {
      category: 'report',
      status: 'active',
      recordDate: '2026-08-03',
      title: '12-Lead Resting ECG Report',
      details: {
        facilityName: 'Narayana Health Heart Centre',
        diagnosedBy: 'Dr. A. Iyer (Cardiology)',
        reportFileName: 'ECG_Resting_Aug2026.pdf',
        reportSummary: 'Normal sinus rhythm (68 bpm). No ST-T abnormalities detected.',
        description: 'Pre-marathon cardiac fitness clearance.',
        privateNotes: 'Cleared for half-marathon training.',
      },
    },
  ];

  for (const item of sampleEntries) {
    await createEntryForUser(demoProfile.id, item);
  }

  const now = Date.now();
  const sampleShares = [
    {
      recipientName: 'Dr. Priya Nair — Apollo Heart Clinic',
      purpose: 'Cardiology Follow-up',
      allowedCategories: ['allergy', 'medication', 'report'],
      includeBasicProfile: true,
      durationMinutes: 1440,
      expiresAt: new Date(now + 24 * 60 * 60 * 1000),
      revoked: false,
      accessCount: 2,
      lastAccessedAt: new Date(now - 35 * 60 * 1000),
    },
    {
      recipientName: 'City Emergency Triage Desk',
      purpose: 'Urgent Care Allergy Check',
      allowedCategories: ['allergy', 'history'],
      includeBasicProfile: true,
      durationMinutes: 120,
      expiresAt: new Date(now + 2 * 60 * 60 * 1000),
      revoked: false,
      accessCount: 1,
      lastAccessedAt: new Date(now - 12 * 60 * 1000),
    },
    {
      recipientName: 'MedPlus Pharmacy Counter',
      purpose: 'Prescription Verification',
      allowedCategories: ['allergy', 'medication'],
      includeBasicProfile: false,
      durationMinutes: 30,
      expiresAt: new Date(now + 15 * 60 * 1000),
      revoked: true,
      revokedAt: new Date(now - 50 * 60 * 1000),
      accessCount: 1,
      lastAccessedAt: new Date(now - 55 * 60 * 1000),
    },
    {
      recipientName: 'SRL Diagnostics Lab Reception',
      purpose: 'Annual Blood Panel Review',
      allowedCategories: ['report'],
      includeBasicProfile: true,
      durationMinutes: 60,
      expiresAt: new Date(now - 3 * 60 * 60 * 1000),
      revoked: false,
      accessCount: 3,
      lastAccessedAt: new Date(now - 4 * 60 * 60 * 1000),
    },
  ];

  for (const s of sampleShares) {
    await createShareForUser(demoProfile.id, s);
  }

  return demoProfile;
}