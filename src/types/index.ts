export type AssetStatus = 'using' | 'maintenance' | 'pending' | 'broken';

export interface Asset {
  stt?: number;
  code: string; // VN Name (e.g. CEVA09P-01014)
  fixedCode?: string; // FIXED CODE (e.g. 111606A09)
  name: string; // GOODS NAME (e.g. COMPUTER)
  specifications?: string; // SPECIFICATIONS
  serial: string; // SERIAL NUMBER
  hostname: string;
  holder: string; // USER DEPT
  dept: string; // DEPT / Position
  location?: string; // LOCATION (e.g. MER)
  supplier?: string; // SUPPLIER
  macLan?: string; // MAC LAN
  macWireless?: string; // MAC Wireless
  connectWith?: string; // Connect with
  rackLoc: string;
  status: AssetStatus;
  updatedAt: string;
}

export interface BinItem {
  sku: string;
  name: string;
  qty: number;
  min: number;
  unit: string;
}

export interface Bin {
  code: string;
  label: string;
  capacity: number;
  items: BinItem[];
}

export interface Rack {
  id: string;
  name: string;
  capacity: number;
  bins: Bin[];
}

export type LogType = 'PICK' | 'RETURN' | 'STATUS';

export interface OperationLog {
  id: string;
  type: LogType;
  rack: string;
  code: string;
  name: string;
  qty: number;
  actor: string;
  note: string;
  time: string;
}

export type ConnectionMode = 'online' | 'demo';

export interface Session {
  username: string;
  fullName?: string;
  serverUrl: string;
  token: string;
  mode: ConnectionMode;
  remember: boolean;
}

export interface DashboardKPIs {
  totalAssets: number;
  usingAssets: number;
  totalStock: number;
  lowRacks: number;
}
