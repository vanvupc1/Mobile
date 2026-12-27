import { Colors } from "@/theme/colors";
import type { AssetStatus, LogType, Rack } from "@/types";

export interface StatusMeta {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export function statusMeta(st: AssetStatus): StatusMeta {
  const map: Record<AssetStatus, StatusMeta> = {
    using: {
      label: "In Use",
      bg: Colors.emerald[50],
      text: Colors.emerald[700],
      border: Colors.emerald[200],
      dot: Colors.emerald[500],
    },
    maintenance: {
      label: "Under Maintenance",
      bg: Colors.amber[50],
      text: Colors.amber[700],
      border: Colors.amber[200],
      dot: Colors.amber[500],
    },
    pending: {
      label: "Pending Allocation",
      bg: Colors.sky[50],
      text: Colors.sky[700],
      border: Colors.sky[200],
      dot: Colors.sky[500],
    },
    broken: {
      label: "Damaged / Scrapped",
      bg: Colors.rose[50],
      text: Colors.rose[700],
      border: Colors.rose[200],
      dot: Colors.rose[500],
    },
  };
  return map[st] || map.pending;
}

export function logTypeMeta(type: LogType): {
  label: string;
  bg: string;
  text: string;
  border: string;
} {
  const map: Record<
    LogType,
    { label: string; bg: string; text: string; border: string }
  > = {
    PICK: {
      label: "PICK",
      bg: Colors.amber[50],
      text: Colors.amber[700],
      border: Colors.amber[200],
    },
    RETURN: {
      label: "RETURN",
      bg: Colors.emerald[50],
      text: Colors.emerald[700],
      border: Colors.emerald[200],
    },
    STATUS: {
      label: "CHANGE STATUS",
      bg: Colors.brand[50],
      text: Colors.brand[600],
      border: Colors.brand[100],
    },
  };
  return map[type] || map.STATUS;
}

export function getRackStats(rack: Rack): {
  totalQty: number;
  lowCount: number;
  pct: number;
} {
  let totalQty = 0;
  let lowCount = 0;
  rack.bins.forEach((b) =>
    b.items.forEach((it) => {
      totalQty += it.qty;
      if (it.qty < it.min) lowCount++;
    }),
  );
  const pct = Math.min(
    100,
    Math.round((totalQty / (rack.capacity || 10)) * 100),
  );
  return { totalQty, lowCount, pct };
}
