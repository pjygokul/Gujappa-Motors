import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const PERMISSIONS = [
  { code: 'dashboard.read', module: 'dashboard', description: 'View dashboard KPIs and charts' },
  { code: 'customers.read', module: 'customers', description: 'View customers' },
  { code: 'customers.write', module: 'customers', description: 'Create and edit customers' },
  { code: 'vehicles.read', module: 'vehicles', description: 'View vehicles and ownership' },
  { code: 'vehicles.write', module: 'vehicles', description: 'Register and update vehicles' },
  { code: 'services.read', module: 'services', description: 'View job cards and service history' },
  { code: 'services.write', module: 'services', description: 'Create and manage job cards' },
  { code: 'invoices.read', module: 'sales', description: 'View invoices and payments' },
  { code: 'invoices.write', module: 'sales', description: 'Create GST/non-GST invoices and record payments' },
  { code: 'inventory.read', module: 'inventory', description: 'View products, stock and suppliers' },
  { code: 'inventory.write', module: 'inventory', description: 'Manage stock, suppliers and purchases' },
  { code: 'employees.read', module: 'employees', description: 'View employees and roles' },
  { code: 'employees.write', module: 'employees', description: 'Manage employees' },
  { code: 'branches.read', module: 'branches', description: 'View business verticals and branches' },
  { code: 'branches.write', module: 'branches', description: 'Manage branches' },
  { code: 'expenses.read', module: 'expenses', description: 'View expenses' },
  { code: 'expenses.write', module: 'expenses', description: 'Record and edit expenses' },
  { code: 'reports.read', module: 'reports', description: 'View and export reports' },
  { code: 'ai.read', module: 'ai', description: 'Access AI Business Analysis and Assistant' },
  { code: 'settings.manage', module: 'settings', description: 'Manage platform settings and audit logs' },
];

const ROLES: Array<{
  name: string;
  displayName: string;
  description: string;
  perms: string[];
}> = [
  {
    name: 'SUPER_ADMIN',
    displayName: 'Super Administrator',
    description: 'Full access across all GUJAPPA divisions, finances, AI analysis and settings.',
    perms: PERMISSIONS.map((p) => p.code),
  },
  {
    name: 'BRANCH_MANAGER',
    displayName: 'Branch Manager',
    description: 'Manages branch operations, job cards, billing, inventory and reports.',
    perms: [
      'dashboard.read',
      'customers.read',
      'customers.write',
      'vehicles.read',
      'vehicles.write',
      'services.read',
      'services.write',
      'invoices.read',
      'invoices.write',
      'inventory.read',
      'inventory.write',
      'employees.read',
      'branches.read',
      'expenses.read',
      'expenses.write',
      'reports.read',
      'ai.read',
    ],
  },
  {
    name: 'SERVICE_ADVISOR',
    displayName: 'Service Advisor',
    description: 'Handles customer intake, vehicle registration, job cards and estimates.',
    perms: [
      'dashboard.read',
      'customers.read',
      'customers.write',
      'vehicles.read',
      'vehicles.write',
      'services.read',
      'services.write',
      'invoices.read',
      'inventory.read',
      'branches.read',
    ],
  },
  {
    name: 'TECHNICIAN',
    displayName: 'Technician',
    description: 'Updates assigned job card inspection notes and repair progress.',
    perms: ['services.read', 'services.write', 'vehicles.read', 'inventory.read'],
  },
  {
    name: 'ACCOUNTANT',
    displayName: 'Accountant',
    description: 'Manages GST/non-GST invoices, payments, expenses and financial reports.',
    perms: [
      'dashboard.read',
      'customers.read',
      'invoices.read',
      'invoices.write',
      'expenses.read',
      'expenses.write',
      'reports.read',
      'ai.read',
    ],
  },
  {
    name: 'INVENTORY_MANAGER',
    displayName: 'Inventory Manager',
    description: 'Controls spare parts, accessories stock, suppliers and purchase restocking.',
    perms: ['inventory.read', 'inventory.write', 'reports.read', 'branches.read'],
  },
];

const VERTICALS = [
  {
    code: 'ACCESSORIES',
    name: 'GUJAPPA Accessories',
    slug: 'accessories',
    tagline: 'Upgrade Your Drive. Enhance Your Experience.',
    description: 'Car audio, lighting, exterior styling, horns, window films, interiors and utility accessories.',
    sortOrder: 1,
    branch: {
      code: 'GJ-ACC-PDK',
      name: 'GUJAPPA Accessories — Pudukkottai',
      phone: '+91 94426 25058',
      secondaryPhone: '+91 94877 85058',
      hoursMonSat: '9:00 AM – 7:00 PM',
      hoursSunday: '9:00 AM – 2:00 PM',
    },
  },
  {
    code: 'MOTORS',
    name: 'GUJAPPA Motors',
    slug: 'motors',
    tagline: 'Complete Car Care. From Start to Finish.',
    description: 'Multi-brand paid service, running repairs, accident restoration, tin work and painting.',
    sortOrder: 2,
    branch: {
      code: 'GJ-MOT-PDK',
      name: 'GUJAPPA Motors — Pudukkottai',
      phone: '+91 76396 85777',
      secondaryPhone: '+91 76395 89777',
      hoursMonSat: '9:00 AM – 7:00 PM',
      hoursSunday: 'Closed',
    },
  },
  {
    code: 'ALIGNMENT',
    name: 'GUJAPPA Wheel Alignment',
    slug: 'alignment',
    tagline: 'Precision That Keeps You Moving.',
    description: '3D wheel alignment, wheel balancing, steering checks and tyre solutions.',
    sortOrder: 3,
    branch: {
      code: 'GJ-ALN-PDK',
      name: 'GUJAPPA Wheel Alignment — Pudukkottai',
      phone: '+91 80158 35058',
      secondaryPhone: null,
      hoursMonSat: '9:00 AM – 7:00 PM',
      hoursSunday: '9:00 AM – 2:00 PM',
    },
  },
  {
    code: 'NANO_CERAMIC',
    name: 'GUJAPPA Nano Ceramic',
    slug: 'nano-ceramic',
    tagline: 'Advanced Protection. Premium Finish.',
    description: 'Nano ceramic coating, paint protection film (PPF), graphene coating and studio detailing.',
    sortOrder: 4,
    branch: {
      code: 'GJ-CER-PDK',
      name: 'GUJAPPA Nano Ceramic — Pudukkottai',
      phone: '+91 94426 25058',
      secondaryPhone: '+91 94877 85058',
      hoursMonSat: '9:00 AM – 7:00 PM',
      hoursSunday: '9:00 AM – 2:00 PM',
    },
  },
];

const SERVICE_CATALOG = [
  // Motors
  { code: 'MOT-PAID-01', verticalCode: 'MOTORS', name: 'Periodic Maintenance Service', category: 'Paid Service', basePrice: 2500, gstRate: 18, estimatedMinutes: 180 },
  { code: 'MOT-RUN-01', verticalCode: 'MOTORS', name: 'Running Mechanical Repair', category: 'Running Repairs', basePrice: 1500, gstRate: 18, estimatedMinutes: 120 },
  { code: 'MOT-AC-01', verticalCode: 'MOTORS', name: 'A/C & Electrical Diagnostics', category: 'Running Repairs', basePrice: 1200, gstRate: 18, estimatedMinutes: 90 },
  { code: 'MOT-ACC-01', verticalCode: 'MOTORS', name: 'Accident Repair & Denting', category: 'Accident Repairs', basePrice: 5000, gstRate: 18, estimatedMinutes: 480 },
  { code: 'MOT-PNT-01', verticalCode: 'MOTORS', name: 'Tin Work & Paint Booth Refinishing', category: 'Tin Work & Painting', basePrice: 4500, gstRate: 18, estimatedMinutes: 480 },
  // Accessories
  { code: 'ACC-AUD-01', verticalCode: 'ACCESSORIES', name: 'Car Audio & Infotainment Installation', category: 'Car Audio & Entertainment', basePrice: 2000, gstRate: 18, estimatedMinutes: 120 },
  { code: 'ACC-LGT-01', verticalCode: 'ACCESSORIES', name: 'LED / Lighting Upgrade Fitment', category: 'Automotive Lighting', basePrice: 1200, gstRate: 18, estimatedMinutes: 60 },
  { code: 'ACC-EXT-01', verticalCode: 'ACCESSORIES', name: 'Exterior Styling & Bumper Fitment', category: 'Exterior Styling', basePrice: 2500, gstRate: 18, estimatedMinutes: 120 },
  { code: 'ACC-INT-01', verticalCode: 'ACCESSORIES', name: 'Leather Seat Cover & Interior Fitment', category: 'Interior Accessories', basePrice: 3500, gstRate: 18, estimatedMinutes: 180 },
  { code: 'ACC-FLM-01', verticalCode: 'ACCESSORIES', name: 'Sun-Control Cooling Window Film', category: 'Window Films', basePrice: 4000, gstRate: 18, estimatedMinutes: 120 },
  // Alignment
  { code: 'ALN-3D-01', verticalCode: 'ALIGNMENT', name: '3D Four-Wheel Alignment', category: '3D Wheel Alignment', basePrice: 600, gstRate: 18, estimatedMinutes: 40 },
  { code: 'ALN-BAL-01', verticalCode: 'ALIGNMENT', name: 'Wheel Balancing (Set of 4)', category: 'Wheel Balancing', basePrice: 500, gstRate: 18, estimatedMinutes: 30 },
  { code: 'ALN-TYR-01', verticalCode: 'ALIGNMENT', name: 'Tyre Mounting & Inspection', category: 'Tyre Services', basePrice: 400, gstRate: 18, estimatedMinutes: 30 },
  // Nano Ceramic
  { code: 'CER-NC-01', verticalCode: 'NANO_CERAMIC', name: 'Nano Ceramic Coating Package', category: 'Nano Ceramic Coating', basePrice: 18000, gstRate: 18, estimatedMinutes: 600 },
  { code: 'CER-PPF-01', verticalCode: 'NANO_CERAMIC', name: 'Paint Protection Film (PPF)', category: 'PPF Coating', basePrice: 35000, gstRate: 18, estimatedMinutes: 960 },
  { code: 'CER-GRP-01', verticalCode: 'NANO_CERAMIC', name: 'Graphene Coating Package', category: 'Graphene Coating', basePrice: 24000, gstRate: 18, estimatedMinutes: 720 },
  { code: 'CER-DET-01', verticalCode: 'NANO_CERAMIC', name: 'Interior & Exterior Studio Detailing', category: 'Detailing', basePrice: 3500, gstRate: 18, estimatedMinutes: 240 },
];

async function main() {
  console.log('Seeding GUJAPPA production-safe configuration (zero fake customer/sales data)...');

  // 1) Permissions
  const permMap = new Map<string, string>();
  for (const p of PERMISSIONS) {
    const row = await prisma.permission.upsert({
      where: { code: p.code },
      update: { module: p.module, description: p.description },
      create: p,
    });
    permMap.set(p.code, row.id);
  }

  // 2) Roles & RolePermissions
  const roleMap = new Map<string, string>();
  for (const r of ROLES) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { displayName: r.displayName, description: r.description },
      create: { name: r.name, displayName: r.displayName, description: r.description, isSystem: true },
    });
    roleMap.set(r.name, role.id);

    for (const code of r.perms) {
      const pid = permMap.get(code);
      if (!pid) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: pid } },
        update: {},
        create: { roleId: role.id, permissionId: pid },
      });
    }
  }

  // 3) Business Verticals & Official Pudukkottai Branches
  const verticalMap = new Map<string, string>();
  for (const v of VERTICALS) {
    const vertical = await prisma.businessVertical.upsert({
      where: { code: v.code },
      update: { name: v.name, tagline: v.tagline, description: v.description, sortOrder: v.sortOrder },
      create: {
        code: v.code,
        name: v.name,
        slug: v.slug,
        tagline: v.tagline,
        description: v.description,
        sortOrder: v.sortOrder,
      },
    });
    verticalMap.set(v.code, vertical.id);

    await prisma.branch.upsert({
      where: { code: v.branch.code },
      update: {
        name: v.branch.name,
        phone: v.branch.phone,
        secondaryPhone: v.branch.secondaryPhone,
        hoursMonSat: v.branch.hoursMonSat,
        hoursSunday: v.branch.hoursSunday,
      },
      create: {
        code: v.branch.code,
        name: v.branch.name,
        verticalId: vertical.id,
        address: 'Near Ram Theatre Bus Stop, Pudukkottai – Madurai Road',
        city: 'Pudukkottai',
        state: 'Tamil Nadu',
        phone: v.branch.phone,
        secondaryPhone: v.branch.secondaryPhone,
        hoursMonSat: v.branch.hoursMonSat,
        hoursSunday: v.branch.hoursSunday,
      },
    });
  }

  // 4) Service Catalogue
  for (const svc of SERVICE_CATALOG) {
    const verticalId = verticalMap.get(svc.verticalCode);
    if (!verticalId) continue;
    await prisma.service.upsert({
      where: { code: svc.code },
      update: {
        name: svc.name,
        category: svc.category,
        basePrice: svc.basePrice,
        gstRate: svc.gstRate,
        estimatedMinutes: svc.estimatedMinutes,
      },
      create: {
        code: svc.code,
        name: svc.name,
        category: svc.category,
        verticalId,
        basePrice: svc.basePrice,
        gstRate: svc.gstRate,
        estimatedMinutes: svc.estimatedMinutes,
      },
    });
  }

  // 5) Initial Super Admin Account (credentials strictly from environment)
  const adminUsername = process.env.SEED_ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@gujappa.com';

  if (adminPassword && adminPassword.length >= 8) {
    const existingAdmin = await prisma.user.findUnique({ where: { username: adminUsername } });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await prisma.user.create({
        data: {
          username: adminUsername,
          email: adminEmail,
          fullName: 'GUJAPPA Administrator',
          passwordHash,
          roleId: roleMap.get('SUPER_ADMIN')!,
        },
      });
      console.log(`Created initial SUPER_ADMIN account "${adminUsername}". Change password immediately after login.`);
    } else {
      console.log(`Admin account "${adminUsername}" already exists — skipped.`);
    }
  } else {
    console.warn('SEED_ADMIN_PASSWORD not set (or < 8 chars) — skipped creating initial admin account.');
  }

  // 5b) Four Branch Admin Accounts (1 per division, scoped strictly to their branch)
  const branchManagerRoleId = roleMap.get('BRANCH_MANAGER')!;
  const defaultBranchPwd = process.env.SEED_BRANCH_ADMIN_PASSWORD || adminPassword;

  const branchAdmins = [
    {
      branchCode: 'GJ-ACC-PDK',
      empCode: 'EMP-ADMIN-ACC',
      username: process.env.SEED_ACCESSORIES_ADMIN_USERNAME || 'accessories_admin',
      password: process.env.SEED_ACCESSORIES_ADMIN_PASSWORD || defaultBranchPwd,
      fullName: 'Accessories Branch Admin',
      mobile: '+919442625058',
      email: 'accessories.admin@gujappa.com',
    },
    {
      branchCode: 'GJ-MOT-PDK',
      empCode: 'EMP-ADMIN-MOT',
      username: process.env.SEED_MOTORS_ADMIN_USERNAME || 'motors_admin',
      password: process.env.SEED_MOTORS_ADMIN_PASSWORD || defaultBranchPwd,
      fullName: 'Motors Branch Admin',
      mobile: '+917639685777',
      email: 'motors.admin@gujappa.com',
    },
    {
      branchCode: 'GJ-ALN-PDK',
      empCode: 'EMP-ADMIN-ALN',
      username: process.env.SEED_ALIGNMENT_ADMIN_USERNAME || 'alignment_admin',
      password: process.env.SEED_ALIGNMENT_ADMIN_PASSWORD || defaultBranchPwd,
      fullName: 'Wheel Alignment Branch Admin',
      mobile: '+918015835058',
      email: 'alignment.admin@gujappa.com',
    },
    {
      branchCode: 'GJ-CER-PDK',
      empCode: 'EMP-ADMIN-CER',
      username: process.env.SEED_CERAMIC_ADMIN_USERNAME || 'ceramic_admin',
      password: process.env.SEED_CERAMIC_ADMIN_PASSWORD || defaultBranchPwd,
      fullName: 'Nano Ceramic Branch Admin',
      mobile: '+919487785058',
      email: 'ceramic.admin@gujappa.com',
    },
  ];

  for (const ba of branchAdmins) {
    if (!ba.password || ba.password.length < 8) {
      console.warn(`Skipped branch admin "${ba.username}" — set SEED_BRANCH_ADMIN_PASSWORD (min 8 chars).`);
      continue;
    }
    const branch = await prisma.branch.findUnique({ where: { code: ba.branchCode } });
    if (!branch) continue;

    const existingUser = await prisma.user.findUnique({ where: { username: ba.username } });
    if (existingUser) {
      console.log(`Branch admin "${ba.username}" already exists — skipped.`);
      continue;
    }

    const emp = await prisma.employee.upsert({
      where: { employeeCode: ba.empCode },
      update: { branchId: branch.id, roleId: branchManagerRoleId },
      create: {
        employeeCode: ba.empCode,
        fullName: ba.fullName,
        mobile: ba.mobile,
        email: ba.email,
        designation: 'Branch Admin',
        branchId: branch.id,
        roleId: branchManagerRoleId,
        joinedAt: new Date(),
      },
    });

    const passwordHash = await bcrypt.hash(ba.password, 12);
    await prisma.user.create({
      data: {
        username: ba.username,
        email: ba.email,
        fullName: ba.fullName,
        passwordHash,
        roleId: branchManagerRoleId,
        employeeId: emp.id,
      },
    });
    console.log(`Created Branch Admin "${ba.username}" for ${branch.name}.`);
  }

  // 6) Default Platform Settings
  const defaultSettings = [
    { key: 'company.name', value: 'GUJAPPA', group: 'company' },
    { key: 'company.address', value: 'Near Ram Theatre Bus Stop, Pudukkottai – Madurai Road, Tamil Nadu', group: 'company' },
    { key: 'company.gstin', value: '', group: 'billing' },
    { key: 'billing.invoice_prefix', value: 'GJ-INV', group: 'billing' },
    { key: 'billing.default_gst_rate', value: '18', group: 'billing' },
    { key: 'billing.currency', value: 'INR', group: 'billing' },
    { key: 'notifications.sms_provider', value: process.env.SMS_PROVIDER || 'mock', group: 'notifications' },
  ];

  for (const s of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
