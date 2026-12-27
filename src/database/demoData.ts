import type { Asset, OperationLog, Rack } from '@/types';

export const DEFAULT_ASSETS: Asset[] = [
  { code: 'CEVA04P-03001', name: 'Intel NUC 13 Pro', serial: 'BTAN3210089P', hostname: 'WHS-NUC-01', holder: 'Rose', dept: 'WHS', rackLoc: '', status: 'using', updatedAt: '2h trước' },
  { code: 'CEVA08N-01011', name: 'Lenovo ThinkPad Gen 7', serial: 'PF4X9K2M', hostname: 'CEVA-LT-01011', holder: 'Ms Trang', dept: 'Block A', rackLoc: '', status: 'using', updatedAt: 'Hôm qua' },
  { code: 'CEVA06M-02045', name: 'Dell 24"', serial: 'CN-0V1234-74445', hostname: 'N/A', holder: 'May Nguyen', dept: 'Kho IT', rackLoc: 'B-01', status: 'pending', updatedAt: '12/12/2026' },
  { code: 'CEVA09S-0510', name: 'Zebra DS2278', serial: '221985230198', hostname: 'N/A', holder: 'Rose', dept: 'Block B', rackLoc: '', status: 'maintenance', updatedAt: '24/12/2026' },
  { code: 'CEVA08N-01028', name: 'Lenovo ThinkPad Gen 7', serial: 'PF3M7R8Q', hostname: 'CEVA-LT-01028', holder: 'Kho IT', dept: 'Kho IT', rackLoc: 'A-01', status: 'pending', updatedAt: '20/12/2026' },
  { code: 'CEVA09P-0018', name: 'Dell 24"', serial: 'X8AB019283', hostname: 'MON-HR-02', holder: 'Ms Trang', dept: 'HR', rackLoc: '', status: 'broken', updatedAt: '10/12/2026' },
];

export const DEFAULT_RACKS: Rack[] = [
  {
    id: 'A',
    name: 'Rack A — Laptop & Mini PC',
    capacity: 12,
    bins: [
      {
        code: 'A-01',
        label: 'Ô A-01: Laptop & Adapter',
        capacity: 6,
        items: [
          { sku: 'CEVA08N-01028', name: 'Lenovo ThinkPad Gen 7', qty: 3, min: 2, unit: 'máy' },
          { sku: 'ADP-65W', name: 'Adapter Type-C 65W', qty: 5, min: 3, unit: 'cái' },
        ],
      },
      {
        code: 'A-02',
        label: 'Ô A-02: Intel NUC 13 Pro',
        capacity: 6,
        items: [
          { sku: 'CEVA04P-03001', name: 'Intel NUC 13 Pro', qty: 2, min: 2, unit: 'bộ' },
        ],
      },
    ],
  },
  {
    id: 'B',
    name: 'Rack B — Màn hình & Phụ kiện',
    capacity: 18,
    bins: [
      {
        code: 'B-01',
        label: 'Ô B-01: Màn hình Dell 24"',
        capacity: 8,
        items: [
          { sku: 'CEVA06M-02045', name: 'Dell 24" P2422H', qty: 4, min: 2, unit: 'cái' },
        ],
      },
      {
        code: 'B-02',
        label: 'Ô B-02: Chuột & Bàn phím',
        capacity: 10,
        items: [
          { sku: 'MOU-M185', name: 'Chuột Logitech M185', qty: 2, min: 5, unit: 'cái' },
        ],
      },
    ],
  },
  {
    id: 'C',
    name: 'Rack C — Barcode & In tem',
    capacity: 12,
    bins: [
      {
        code: 'C-01',
        label: 'Ô C-01: Zebra DS2278',
        capacity: 6,
        items: [
          { sku: 'CEVA09S-0510', name: 'Zebra DS2278', qty: 1, min: 2, unit: 'bộ' },
        ],
      },
      {
        code: 'C-02',
        label: 'Ô C-02: Decal nhiệt 8×5',
        capacity: 6,
        items: [
          { sku: 'DEC-8X5', name: 'Cuộn tem nhiệt 8×5 cm', qty: 5, min: 3, unit: 'cuộn' },
        ],
      },
    ],
  },
  {
    id: 'D',
    name: 'Rack D — Mạng & Dự phòng',
    capacity: 10,
    bins: [
      {
        code: 'D-01',
        label: 'Ô D-01: Switch & Cáp Cat6A',
        capacity: 10,
        items: [
          { sku: 'SW-8P', name: 'Switch Gigabit 8 Port', qty: 2, min: 2, unit: 'cái' },
        ],
      },
    ],
  },
];

export const DEFAULT_LOGS: OperationLog[] = [
  { id: 'LOG-01', type: 'PICK', rack: 'A-01', code: 'CEVA08N-01011', name: 'Lenovo ThinkPad Gen 7', qty: 1, actor: 'Ms Trang', note: 'Cấp phát Block A', time: '26/12 14:10' },
  { id: 'LOG-02', type: 'RETURN', rack: 'C-01', code: 'CEVA09S-0510', name: 'Zebra DS2278', qty: 1, actor: 'Rose', note: 'Trả về kệ kiểm tra', time: '26/12 11:05' },
  { id: 'LOG-03', type: 'STATUS', rack: '-', code: 'CEVA04P-03001', name: 'Intel NUC 13 Pro', qty: 1, actor: 'May Nguyen', note: 'Chờ cấp phát → Đang sử dụng', time: '25/12 16:40' },
];
