// ===== Container 20ft DC Specifications =====
export const CONTAINER_SPEC = {
  type: '20 DC',
  label: 'Container 20 Feet Khô (20 DC)',
  external: { length: 6060, width: 2440, height: 2590 },
  internal: { length: 5898, width: 2352, height: 2393 },
  doorOpening: { width: 2343, height: 2280 },
  maxPayload: 28000,
  maxCbm: 33.2,
  tareWeight: 2300,
};

// ===== Packing Rules =====
export const PACKING_RULES = [
  { id: 'r1', icon: 'ArrowRight', text: 'Hướng chất hàng: Front → Door', category: 'Hướng chất' },
  { id: 'r2', icon: 'RotateCw', text: 'Được phép xoay carton 90°', category: 'Xoay carton' },
  { id: 'r3', icon: 'Ban', text: 'Không trộn PART trong cùng 1 Block', category: 'Phân PART' },
  { id: 'r4', icon: 'Box', text: 'Mỗi PART là một Block riêng', category: 'Phân Block' },
  { id: 'r5', icon: 'Palette', text: 'Mỗi Block có 01 màu riêng biệt', category: 'Màu sắc' },
  { id: 'r6', icon: 'Layers', text: 'Chất hàng từ trong ra ngoài (Front trước)', category: 'Thứ tự chất' },
  { id: 'r7', icon: 'Weight', text: 'Phân bổ trọng lượng đều trên sàn container', category: 'Phân bổ' },
  { id: 'r8', icon: 'PackageCheck', text: 'Không xếp quá cao — dưới mức cửa container', category: 'Chiều cao' },
  { id: 'r9', icon: 'ShieldCheck', text: 'Sử dụng lót/giằng hàng khi cần thiết', category: 'Giằng hàng' },
  { id: 'r10', icon: 'Ruler', text: 'Kiểm tra kích thước thùng trước khi đóng', category: 'Kiểm tra' },
  { id: 'r11', icon: 'ClipboardList', text: 'Ghi chú PART/Block trên sơ đồ đóng hàng', category: 'Ghi chú' },
  { id: 'r12', icon: 'AlertTriangle', text: 'Tổng CBM không vượt quá 33.2 m³', category: 'Giới hạn' },
  { id: 'r13', icon: 'AlertTriangle', text: 'Tổng trọng lượng không vượt quá 28,000 kg', category: 'Giới hạn' },
];

// ===== Part block colors =====
export const PART_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6',
  '#3b82f6', '#a855f7',
];

// ===== Seed Orders =====
export const seedOrders = [
  { id: 'o1', orderNumber: 'KH183', division: 'PAV', destination: 'USA' },
  { id: 'o2', orderNumber: 'KH184', division: 'PAV', destination: 'USA' },
  { id: 'o3', orderNumber: 'KH185', division: 'NEW', destination: 'USA' },
  { id: 'o4', orderNumber: 'KH186', division: 'HG', destination: 'USA' },
];

// ===== Seed Parts =====
export const seedParts = [
  // Order KH183
  { id: 'p1', orderId: 'o1', partName: 'PART 1', productCode: 'A009', masterPo: 'M91846', dcPrefix: '10', poNumber: '134736', divisionCode: 'HG', quantity: 756, weight: 115.5, cartons: 21, cartonLength: 45, cartonWidth: 38, cartonHeight: 16, containerId: 'c1', color: '#6366f1' },
  { id: 'p2', orderId: 'o1', partName: 'PART 2', productCode: 'A009', masterPo: 'M91846', dcPrefix: '10', poNumber: '134736', divisionCode: 'HG', quantity: 2016, weight: 308, cartons: 56, cartonLength: 45, cartonWidth: 38, cartonHeight: 16, containerId: 'c1', color: '#10b981' },
  { id: 'p3', orderId: 'o1', partName: 'PART 3', productCode: 'A009', masterPo: 'M91846', dcPrefix: '10', poNumber: '134736', divisionCode: 'HG', quantity: 864, weight: 132, cartons: 24, cartonLength: 45, cartonWidth: 38, cartonHeight: 16, containerId: null, color: '#f59e0b' },
  { id: 'p4', orderId: 'o1', partName: 'PART 4', productCode: 'A007', masterPo: 'M91846', dcPrefix: '10', poNumber: '134737', divisionCode: 'HG', quantity: 1440, weight: 220, cartons: 40, cartonLength: 61, cartonWidth: 41, cartonHeight: 20, containerId: null, color: '#ef4444' },
  // Order KH184
  { id: 'p5', orderId: 'o2', partName: 'PART 1', productCode: 'B012', masterPo: 'M91852', dcPrefix: '20', poNumber: '134800', divisionCode: 'HG', quantity: 1800, weight: 270, cartons: 50, cartonLength: 50, cartonWidth: 40, cartonHeight: 18, containerId: 'c1', color: '#8b5cf6' },
  { id: 'p6', orderId: 'o2', partName: 'PART 2', productCode: 'B012', masterPo: 'M91852', dcPrefix: '20', poNumber: '134800', divisionCode: 'HG', quantity: 900, weight: 135, cartons: 25, cartonLength: 50, cartonWidth: 40, cartonHeight: 18, containerId: null, color: '#06b6d4' },
  { id: 'p7', orderId: 'o2', partName: 'PART 3', productCode: 'B015', masterPo: 'M91852', dcPrefix: '20', poNumber: '134801', divisionCode: 'HG', quantity: 1200, weight: 180, cartons: 30, cartonLength: 55, cartonWidth: 35, cartonHeight: 22, containerId: null, color: '#ec4899' },
  // Order KH185
  { id: 'p8', orderId: 'o3', partName: 'PART 1', productCode: 'C021', masterPo: 'M91860', dcPrefix: '30', poNumber: '134900', divisionCode: 'NEW', quantity: 600, weight: 90, cartons: 15, cartonLength: 48, cartonWidth: 36, cartonHeight: 15, containerId: 'c2', color: '#84cc16' },
  { id: 'p9', orderId: 'o3', partName: 'PART 2', productCode: 'C021', masterPo: 'M91860', dcPrefix: '30', poNumber: '134900', divisionCode: 'NEW', quantity: 1600, weight: 240, cartons: 40, cartonLength: 48, cartonWidth: 36, cartonHeight: 15, containerId: 'c2', color: '#f97316' },
  // Order KH186
  { id: 'p10', orderId: 'o4', partName: 'PART 1', productCode: 'D030', masterPo: 'M91875', dcPrefix: '40', poNumber: '135000', divisionCode: 'HG', quantity: 720, weight: 108, cartons: 18, cartonLength: 45, cartonWidth: 38, cartonHeight: 16, containerId: null, color: '#14b8a6' },
  { id: 'p11', orderId: 'o4', partName: 'PART 2', productCode: 'D030', masterPo: 'M91875', dcPrefix: '40', poNumber: '135000', divisionCode: 'HG', quantity: 1080, weight: 162, cartons: 27, cartonLength: 45, cartonWidth: 38, cartonHeight: 16, containerId: null, color: '#3b82f6' },
];

// ===== Seed Containers =====
export const seedContainers = [
  { id: 'c1', name: 'Container 01', type: '20 DC', maxCbm: 33.2, maxWeight: 28000, internal: { ...CONTAINER_SPEC.internal } },
  { id: 'c2', name: 'Container 02', type: '20 DC', maxCbm: 33.2, maxWeight: 28000, internal: { ...CONTAINER_SPEC.internal } },
  { id: 'c3', name: 'Container 03', type: '20 DC', maxCbm: 33.2, maxWeight: 28000, internal: { ...CONTAINER_SPEC.internal } },
];