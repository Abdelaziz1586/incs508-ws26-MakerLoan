import type {
  EquipmentItem,
  Loan,
  NotificationItem,
  Reservation,
  User,
} from '../types/domain';
import { addDays, addHours } from '../utils/dates';

export const INITIAL_SIMULATED_NOW = '2026-11-30T10:00:00.000Z';

export const SEED_USERS: User[] = [
  {
    id: 'user-student-1',
    universityId: 'STU-2024011',
    name: 'Maya Hassan',
    email: 'maya.hassan@university.edu',
    department: 'Mechanical Engineering',
    role: 'student',
  },
  {
    id: 'user-student-2',
    universityId: 'STU-2024087',
    name: 'Omar Adel',
    email: 'omar.adel@university.edu',
    department: 'Industrial Design',
    role: 'student',
  },
  {
    id: 'user-staff-1',
    universityId: 'STF-1042',
    name: 'Dr. Nadia Farouk',
    email: 'n.farouk@university.edu',
    department: 'Mechatronics Faculty',
    role: 'staff',
  },
  {
    id: 'user-assistant-1',
    universityId: 'AST-309',
    name: 'Tarek Mansour',
    email: 't.mansour@university.edu',
    department: 'MakerSpace Loan Desk',
    role: 'student_assistant',
  },
];

export const SEED_EQUIPMENT: EquipmentItem[] = [
  {
    id: 'eq-1',
    assetTag: 'CAM-001',
    name: 'Sony Alpha a7 IV Kit',
    category: 'Cameras & Optics',
    takeHomePolicy: 'Take-Home',
    status: 'Available',
    location: 'Media Cabinet A2',
    description: 'Full-frame mirrorless camera with 28-70mm lens, 2 batteries, and SD card.',
  },
  {
    id: 'eq-2',
    assetTag: 'PWR-014',
    name: 'Bosch GSR 18V Cordless Drill',
    category: 'Power Tools',
    takeHomePolicy: 'Take-Home',
    status: 'Available',
    location: 'Tool Wall B1',
    description: '18V brushless drill/driver with metric bit set and charger.',
  },
  {
    id: 'eq-3',
    assetTag: 'MSR-008',
    name: 'Rigol DS1054Z Oscilloscope',
    category: 'Measuring Instruments',
    takeHomePolicy: 'Maker-Space Only',
    status: 'Checked-out',
    location: 'Electronics Bench 3',
    description: '4-channel 50MHz digital oscilloscope with passive probes.',
    expectedReturnDate: addHours(INITIAL_SIMULATED_NOW, 18),
  },
  {
    id: 'eq-4',
    assetTag: 'FAB-003',
    name: 'Prusa MK4 3D Printer Bay #2',
    category: 'Laser & Fabrication',
    takeHomePolicy: 'Maker-Space Only',
    status: 'Available',
    location: 'Fabrication Zone F1',
    description: 'High-speed FFF 3D printer reserved in time slots inside the MakerSpace.',
  },
  {
    id: 'eq-5',
    assetTag: 'ELC-021',
    name: 'Arduino Sensor & Actuator Kit',
    category: 'Electronics & Kits',
    takeHomePolicy: 'Take-Home',
    status: 'Reserved',
    location: 'Shelf E4',
    description: 'Uno R4 WiFi, breadboard, ultrasonic sensor, servo, and jumper pack.',
  },
  {
    id: 'eq-6',
    assetTag: 'PWR-022',
    name: 'Makita Orbital Sander',
    category: 'Power Tools',
    takeHomePolicy: 'Maker-Space Only',
    status: 'Undergoing-repairs',
    location: 'Maintenance Locker',
    description: 'Random orbital sander currently awaiting dust-bag latch replacement.',
  },
  {
    id: 'eq-7',
    assetTag: 'MSR-015',
    name: 'Fluke 87V Industrial Multimeter',
    category: 'Measuring Instruments',
    takeHomePolicy: 'Take-Home',
    status: 'Checked-out',
    location: 'Instrument Drawer C1',
    description: 'True-RMS industrial multimeter with alligator leads.',
    expectedReturnDate: addHours(INITIAL_SIMULATED_NOW, -12),
  },
  {
    id: 'eq-8',
    assetTag: 'CAM-009',
    name: 'Zoom H6 Portable Audio Recorder',
    category: 'Cameras & Optics',
    takeHomePolicy: 'Take-Home',
    status: 'Available',
    location: 'Media Cabinet A4',
    description: '6-track portable audio recorder with XY stereo capsule.',
  },
];

export const SEED_RESERVATIONS: Reservation[] = [
  {
    id: 'res-1',
    equipmentId: 'eq-5',
    borrowerId: 'user-student-1',
    pickupDate: addHours(INITIAL_SIMULATED_NOW, -2),
    returnDate: addDays(INITIAL_SIMULATED_NOW, 2),
    status: 'Active',
    createdAt: addHours(INITIAL_SIMULATED_NOW, -10),
    statusNote: 'Awaiting pickup at Loan Desk (expires 24h after scheduled pickup).',
  },
];

export const SEED_LOANS: Loan[] = [
  {
    id: 'loan-1',
    equipmentId: 'eq-3',
    borrowerId: 'user-student-1',
    checkoutType: 'walk-in',
    checkedOutById: 'user-assistant-1',
    checkedOutAt: addDays(INITIAL_SIMULATED_NOW, -1),
    dueDate: addHours(INITIAL_SIMULATED_NOW, 18),
    status: 'Active',
  },
  {
    id: 'loan-2',
    equipmentId: 'eq-7',
    borrowerId: 'user-student-2',
    checkoutType: 'walk-in',
    checkedOutById: 'user-assistant-1',
    checkedOutAt: addDays(INITIAL_SIMULATED_NOW, -3),
    dueDate: addHours(INITIAL_SIMULATED_NOW, -12),
    status: 'Overdue',
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'user-student-2',
    loanId: 'loan-2',
    type: 'overdue_daily',
    title: 'Overdue Return Reminder',
    message: 'Fluke 87V Industrial Multimeter (MSR-015) is past its return deadline. Please return it to the Loan Desk.',
    createdAt: addHours(INITIAL_SIMULATED_NOW, -1),
    read: false,
    dedupeKey: 'loan-2:seed-overdue',
  },
];
