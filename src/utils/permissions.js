export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  GIAM_SAT: 'giam_sat',
  KTV: 'ktv',
  LAI_XE: 'lai_xe',
  KHO: 'kho',
  CVDV: 'cvdv',
};

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  giam_sat: 'Giám sát',
  ktv: 'KTV',
  lai_xe: 'Lái xe',
  kho: 'Kho',
  cvdv: 'CVDV',
};

export const ROLE_DESCRIPTIONS = {
  super_admin: 'Toàn quyền hệ thống, quản lý tài khoản Admin và Super Admin',
  admin: 'Toàn quyền: quản lý xe, thợ, báo cáo, địa điểm, giám sát và tài khoản',
  giam_sat: 'Quản lý xe, phân công thợ, xem báo cáo như trước. Chi tiết công việc, lịch sử sửa chữa và thợ rảnh xem toàn bộ dữ liệu trong tổ (TT)',
  ktv: 'Chỉ xem xe, công việc và lịch sử sửa chữa của chính mình',
  lai_xe: 'Quyền như KTV, thêm chức năng tải ảnh chứng từ',
  kho: 'Quyền như KTV, thêm chức năng tải ảnh chứng từ',
  cvdv: 'Quyền như Giám sát, thêm chức năng tải ảnh chứng từ',
};

/** Role dùng trong form tạo/sửa tài khoản */
export const ASSIGNABLE_ROLES = ['super_admin', 'admin', 'giam_sat', 'ktv', 'lai_xe', 'kho', 'cvdv'];

/** Role xem/hành xử như KTV (lọc xe của mình khi liên kết thợ) */
export const KTV_LIKE_ROLES = ['ktv', 'lai_xe', 'kho'];

/** Role xem/hành xử như Giám sát */
export const GIAM_SAT_LIKE_ROLES = ['giam_sat', 'cvdv'];


export const CAR_STATUS_LABELS = {
  pending: 'Chờ sửa',
  working: 'Đang sửa',
  done: 'Sửa xong',
  waiting_wash: 'Chờ rửa',
  waiting_handover: 'Chờ giao',
  additional_repair: 'Sửa bổ sung',
  delivered: 'Đã giao',
};

export const ACTIVE_CAR_STATUSES = [
  'pending',
  'working',
  'done',
  'waiting_wash',
  'waiting_handover',
  'additional_repair',
];

// Xe ở các trạng thái này mới khiến thợ được coi là đang bận (đồng bộ backend workerStatus.js)
export const BUSY_CAR_STATUSES = ['working', 'waiting_wash', 'additional_repair'];

export const ADMIN_AREA_PATH = '/admin';

/**
 * adminArea: page nằm trong khu vực quản trị (/admin).
 * - Admin: vào qua portal /admin, ẩn khỏi drawer phân công.
 * - Giám sát: vẫn thấy trên drawer chính nếu có quyền (trừ mục chỉ admin).
 * path: route app chính (giám sát / bookmark).
 * adminPath: route trong portal admin.
 */
export const PERMISSION_CATALOG = [
  { key: 'cars.today', label: 'Xe trong ngày', group: 'Quản lý xe', path: '/cars', defaultRoles: ['admin', 'giam_sat', 'ktv', 'lai_xe', 'kho', 'cvdv'] },
  { key: 'cars.manage', label: 'Quản lý xe', group: 'Quản lý xe', path: '/cars/manage', defaultRoles: ['admin', 'giam_sat', 'ktv', 'lai_xe', 'kho', 'cvdv'] },
  { key: 'cars.add', label: 'Thêm xe', group: 'Quản lý xe', path: '/cars/add', defaultRoles: ['admin', 'giam_sat', 'cvdv'] },
  {
    key: 'cars.upload-image',
    label: 'Tải ảnh',
    group: 'Quản lý xe',
    path: '/upload-image',
    defaultRoles: ['admin', 'giam_sat', 'ktv', 'lai_xe', 'kho', 'cvdv'],
  },
  { key: 'cars.delete', label: 'Xóa xe', group: 'Quản lý xe', defaultRoles: ['admin'] },
  { key: 'cars.voice', label: 'Nghe thông báo thao tác (Quản lý xe)', group: 'Quản lý xe', defaultRoles: ['admin', 'giam_sat', 'cvdv'] },
  {
    key: 'workers.main',
    label: 'Danh sách thợ',
    group: 'Thợ & công việc',
    path: '/workers/main',
    adminPath: '/admin/workers',
    adminArea: true,
    adminGroup: 'Quản lý',
    defaultRoles: ['admin', 'giam_sat', 'cvdv'],
  },
  { key: 'workers.woker', label: 'Chi tiết công việc', group: 'Thợ & công việc', path: '/woker', defaultRoles: ['admin', 'giam_sat', 'ktv', 'lai_xe', 'kho', 'cvdv'] },
  { key: 'workers.available', label: 'Thợ rảnh', group: 'Thợ & công việc', path: '/workers/available', defaultRoles: ['admin', 'giam_sat', 'cvdv'] },
  { key: 'workers.repair-history', label: 'Lịch sử sửa chữa', group: 'Thợ & công việc', path: '/repair-history', defaultRoles: ['admin', 'giam_sat', 'ktv', 'lai_xe', 'kho', 'cvdv'] },
  {
    key: 'teams.manage',
    label: 'Quản lý tổ',
    group: 'Thợ & công việc',
    path: '/teams',
    adminPath: '/admin/teams',
    adminArea: true,
    adminGroup: 'Quản lý',
    defaultRoles: ['admin', 'giam_sat', 'cvdv'],
  },
  {
    key: 'worker-groups.manage',
    label: 'Nhóm thợ',
    group: 'Thợ & công việc',
    path: '/worker-groups',
    adminPath: '/admin/worker-groups',
    adminArea: true,
    adminGroup: 'Quản lý',
    defaultRoles: ['admin'],
  },
  { key: 'reports.revenue', label: 'Doanh thu thợ', group: 'Báo cáo', path: '/workers/revenue-chart', defaultRoles: ['admin', 'giam_sat', 'cvdv'] },
  {
    key: 'reports.dashboard',
    label: 'Dashboard tổng quan',
    group: 'Báo cáo',
    path: '/dashboard',
    adminPath: '/admin/dashboard',
    adminArea: true,
    adminGroup: 'Tổng quan',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  { key: 'reports.praise', label: 'Tuyên dương tuần', group: 'Báo cáo', path: '/workers/weekly-praise', defaultRoles: ['admin', 'giam_sat', 'cvdv'] },
  { key: 'reports.warning', label: 'Cảnh báo tuần', group: 'Báo cáo', path: '/workers/weekly-warning', defaultRoles: ['admin', 'giam_sat', 'cvdv'] },
  {
    key: 'system.locations',
    label: 'Địa điểm',
    group: 'Hệ thống',
    path: '/locations',
    adminPath: '/admin/locations',
    adminArea: true,
    adminGroup: 'Hệ thống',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'system.insurance',
    label: 'Bảo hiểm',
    group: 'Hệ thống',
    path: '/insurance',
    adminPath: '/admin/insurance',
    adminArea: true,
    adminGroup: 'Quản lý',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'system.supervisors',
    label: 'Giám sát',
    group: 'Hệ thống',
    path: '/supervisors',
    adminPath: '/admin/supervisors',
    adminArea: true,
    adminGroup: 'Hệ thống',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'system.users',
    label: 'Tài khoản',
    group: 'Hệ thống',
    path: '/users',
    adminPath: '/admin/users',
    adminArea: true,
    adminGroup: 'Hệ thống',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'system.permissions',
    label: 'Phân chức năng',
    group: 'Hệ thống',
    path: '/account-permissions',
    adminPath: '/admin/account-permissions',
    adminArea: true,
    adminGroup: 'Hệ thống',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'system.audit-logs',
    label: 'Lịch sử thao tác',
    group: 'Hệ thống',
    path: '/audit-logs',
    adminPath: '/admin/audit-logs',
    adminArea: true,
    adminGroup: 'Hệ thống',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'system.settings',
    label: 'Cài đặt',
    group: 'Hệ thống',
    path: '/settings',
    adminPath: '/admin/settings',
    adminArea: true,
    adminGroup: 'Hệ thống',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'payroll.manage',
    label: 'Tính lương tháng',
    group: 'Báo cáo',
    path: '/payroll',
    adminPath: '/admin/payroll',
    adminArea: true,
    adminGroup: 'Tổng quan',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
  {
    key: 'labels.qr',
    label: 'Tem QR',
    group: 'Hệ thống',
    path: '/qr-labels',
    adminPath: '/admin/qr-labels',
    adminArea: true,
    adminGroup: 'Quản lý',
    hideFromNav: true,
    defaultRoles: ['admin'],
  },
];

export const ADMIN_NAV_GROUP_ORDER = ['Tổng quan', 'Quản lý', 'Hệ thống'];

export const ADMIN_AREA_ITEMS = PERMISSION_CATALOG.filter((item) => item.adminArea && item.adminPath);

export const PERMISSION_KEYS = PERMISSION_CATALOG.map((item) => item.key);

export const NAV_GROUPS = [...new Set(PERMISSION_CATALOG.map((item) => item.group))].map((title) => ({
  title,
  items: PERMISSION_CATALOG
    .filter((item) => item.group === title && item.path && !item.hideFromNav)
    .map((item) => ({
      label: item.label,
      path: item.path,
      permission: item.key,
      roles: item.defaultRoles,
      adminArea: Boolean(item.adminArea),
    })),
}));

/** Khu vực quản trị /admin — chỉ admin. ManageCars và app phân công không đổi. */
export const isSuperAdmin = (u) => (typeof u === 'object' ? u?.role : u) === ROLES.SUPER_ADMIN;
export const isAdmin = (u) => [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(typeof u === 'object' ? u?.role : u);
export const canManageAccount = (actor, target) => Boolean(actor) && (isSuperAdmin(actor) || !isAdmin(target));
export const getAssignableRolesForUser = (actor) => ASSIGNABLE_ROLES.filter((role) => isSuperAdmin(actor) || !isAdmin(role));
export const canAccessAdminArea = (user) => isAdmin(user);

export const getDefaultPermissionsForRole = (role) =>
  isAdmin(role) ? PERMISSION_KEYS : PERMISSION_CATALOG.filter((item) => item.defaultRoles.includes(role)).map((item) => item.key);

export const usesCustomPermissions = (user) => Array.isArray(user?.permissions) && user.permissions.length > 0;

export const getEffectivePermissions = (user) => {
  if (!user) return [];
  if (isAdmin(user)) return PERMISSION_KEYS;
  if (usesCustomPermissions(user)) return user.permissions;
  return getDefaultPermissionsForRole(user.role);
};

export const hasPermission = (user, permissionKey) => {
  if (!user) return false;
  if (isAdmin(user)) return true;
  return getEffectivePermissions(user).includes(permissionKey);
};

export const getNavGroupsForUser = (user) => {
  const allowed = new Set(getEffectivePermissions(user));
  const isAdmin = canAccessAdminArea(user);

  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (!allowed.has(item.permission)) return false;
      // Admin dùng portal /admin — ẩn các mục adminArea khỏi drawer phân công
      if (isAdmin && item.adminArea) return false;
      return true;
    }),
  })).filter((group) => group.items.length > 0);

  if (!isAdmin) return groups;

  const adminHome = '/admin/dashboard';
  const adminActivePaths = [
    ADMIN_AREA_PATH,
    adminHome,
    ...ADMIN_AREA_ITEMS.map((item) => item.adminPath),
    ...ADMIN_AREA_ITEMS.map((item) => item.path),
  ];

  return [
    ...groups,
    {
      title: 'Quản trị',
      items: [
        {
          label: 'Khu vực quản trị',
          path: adminHome,
          permission: 'admin.area',
          activePaths: adminActivePaths,
        },
      ],
    },
  ];
};

export const getAdminNavGroupsForUser = (user) => {
  if (!canAccessAdminArea(user)) return [];

  const allowed = new Set(getEffectivePermissions(user));
  const items = ADMIN_AREA_ITEMS.filter((item) => allowed.has(item.key)).map((item) => ({
    key: item.key,
    label: item.label,
    path: item.adminPath,
    permission: item.key,
    group: item.adminGroup || item.group,
  }));

  return ADMIN_NAV_GROUP_ORDER.map((title) => ({
    title,
    items: items.filter((item) => item.group === title),
  })).filter((group) => group.items.length > 0);
};

export const getAdminPathForPermission = (permissionKey) =>
  PERMISSION_CATALOG.find((item) => item.key === permissionKey)?.adminPath || null;

export const getFirstAllowedPath = (user) => {
  if (!user) return '/login';
  const groups = getNavGroupsForUser(user);
  const firstItem = groups[0]?.items?.[0];
  return firstItem?.path || '/cars';
};

export const getPermissionGroups = () =>
  [...new Set(PERMISSION_CATALOG.map((item) => item.group))].map((group) => ({
    group,
    items: PERMISSION_CATALOG.filter((item) => item.group === group),
  }));

export const isKtv = (roleOrUser) => {
  const role = typeof roleOrUser === 'object' ? roleOrUser?.role : roleOrUser;
  return KTV_LIKE_ROLES.includes(role);
};

export const isGiamSat = (roleOrUser) => {
  const role = typeof roleOrUser === 'object' ? roleOrUser?.role : roleOrUser;
  return role === ROLES.GIAM_SAT;
};

export const isGiamSatLike = (roleOrUser) => {
  const role = typeof roleOrUser === 'object' ? roleOrUser?.role : roleOrUser;
  return GIAM_SAT_LIKE_ROLES.includes(role);
};

export const canManageCars = (roleOrUser) => {
  if (typeof roleOrUser === 'object') return hasPermission(roleOrUser, 'cars.manage');
  return ['super_admin', 'admin', 'giam_sat', 'ktv', 'lai_xe', 'kho', 'cvdv'].includes(roleOrUser);
};

export const canEditManagedCars = (user) =>
  hasPermission(user, 'cars.manage') && !isKtv(user);

export const canDeleteCars = (roleOrUser) => {
  if (typeof roleOrUser === 'object') return hasPermission(roleOrUser, 'cars.delete');
  return isAdmin(roleOrUser);
};

export const canHearOperationVoice = (roleOrUser) => {
  if (typeof roleOrUser === 'object') return hasPermission(roleOrUser, 'cars.voice');
  return ['super_admin', 'admin', 'giam_sat', 'cvdv'].includes(roleOrUser);
};

export const canPollOperationLogs = (user) => {
  if (!user) return false;
  if (isAdmin(user) || isGiamSatLike(user)) return true;
  return hasPermission(user, 'system.audit-logs');
};
