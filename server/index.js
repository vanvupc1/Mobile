const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Account, Asset, Rack, Log } = require("./models");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "itasset-rack-dev-secret";
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/itasset_rack";

app.use(cors());
app.use(express.json());

const STATUS_LABELS = {
  using: "Đang sử dụng",
  maintenance: "Đang bảo trì",
  pending: "Chờ cấp phát",
  broken: "Hỏng / Thanh lý",
};

const SEED_ASSETS = [
  {
    code: "CEVA04P-03001",
    name: "Intel NUC 13 Pro",
    serial: "BTAN3210089P",
    hostname: "WHS-NUC-01",
    holder: "Rose",
    dept: "WHS",
    rackLoc: "",
    status: "using",
    updatedAt: "2h trước",
  },
  {
    code: "CEVA09P-01014",
    fixedCode: "111606A09",
    specifications: "H510M-H / Core i5-10400 / 8GB RAM / 240GB SSD",
    holder: "Van Vu Nguyen (ISD/CETVN)",
    dept: "ISD",
    name: "Computer",
    location: "ISD",
    supplier: "VKP",
    macLan: "10-FF-E0-4C-F8-D8",
    status: "using",
  },
  {
    code: "CEVA08N-01011",
    name: "Lenovo ThinkPad Gen 7",
    serial: "PF4X9K2M",
    hostname: "CEVA-LT-01011",
    holder: "Ms Trang",
    dept: "Block A",
    rackLoc: "",
    status: "using",
    updatedAt: "Hôm qua",
  },
  {
    code: "CEVA06M-02045",
    name: 'Dell 24"',
    serial: "CN-0V1234-74445",
    hostname: "N/A",
    holder: "May Nguyen",
    dept: "Kho IT",
    rackLoc: "B-01",
    status: "pending",
    updatedAt: "12/12/2026",
  },
  {
    code: "CEVA09S-0510",
    name: "Zebra DS2278",
    serial: "221985230198",
    hostname: "N/A",
    holder: "Rose",
    dept: "Block B",
    rackLoc: "",
    status: "maintenance",
    updatedAt: "24/12/2026",
  },
  {
    code: "CEVA08N-01028",
    name: "Lenovo ThinkPad Gen 7",
    serial: "PF3M7R8Q",
    hostname: "CEVA-LT-01028",
    holder: "Kho IT",
    dept: "Kho IT",
    rackLoc: "A-01",
    status: "pending",
    updatedAt: "20/12/2026",
  },
  {
    code: "CEVA09P-0018",
    name: 'Dell 24"',
    serial: "X8AB019283",
    hostname: "MON-HR-02",
    holder: "Ms Trang",
    dept: "HR",
    rackLoc: "",
    status: "broken",
    updatedAt: "10/12/2026",
  },
];

const SEED_RACKS = [
  {
    id: "A",
    name: "Storage Rack 1 — Access Point & Switch Ruijie",
    capacity: 12,
    bins: [
      {
        code: "A-01",
        label: "Ô A-01: Access Point",
        capacity: 6,
        items: [
          {
            sku: "Ruijie RG-AP680 (CD)",
            name: "Access Point 680 CD",
            qty: 10,
            min: 2,
            unit: "Cái",
          },
          {
            sku: "RUIJIE RG-AP680-L",
            name: "Access Point 680 L",
            qty: 5,
            min: 2,
            unit: "Cái",
          },
        ],
      },
      {
        code: "A-02",
        label: "Ô A-02: Switch Ruijie",
        capacity: 6,
        items: [
          {
            sku: "RG-S2915-24GT4MS-P-L",
            name: "SWITCHES RUJIE 2915 24 PORT POE",
            qty: 2,
            min: 2,
            unit: "bộ",
          },
          {
            sku: "RG-S2915-48GT4MS-L",
            name: "SWITCHES RUJIE 2915 48 PORT",
            qty: 2,
            min: 2,
            unit: "bộ",
          },
        ],
      },
    ],
  },
  {
    id: "B",
    name: "Storage Rack 2 — Industrial PC",
    capacity: 66,
    bins: [
      {
        code: "B-01",
        label: "Ô B-01: Industrial PC",
        capacity: 30,
        items: [
          {
            sku: "JYN119-T",
            name: "Industrial PC Android JYN119-T",
            qty: 30,
            min: 2,
            unit: "Cái",
          },
        ],
      },
      {
        code: "B-02",
        label: "Ô B-02: Industrial PC ",
        capacity: 36,
        items: [
          {
            sku: "PC JYR10-A",
            name: "Industrial PC Panel PC JYR10-A",
            qty: 36,
            min: 2,
            unit: "Cái",
          },
        ],
      },
    ],
  },
  {
    id: "C",
    name: "Rack C — Barcode & In tem",
    capacity: 12,
    bins: [
      {
        code: "C-01",
        label: "Ô C-01: Zebra DS2278",
        capacity: 6,
        items: [
          {
            sku: "CEVA09S-0510",
            name: "Zebra DS2278",
            qty: 1,
            min: 2,
            unit: "bộ",
          },
        ],
      },
      {
        code: "C-02",
        label: "Ô C-02: Decal nhiệt 8×5",
        capacity: 6,
        items: [
          {
            sku: "DEC-8X5",
            name: "Cuộn tem nhiệt 8×5 cm",
            qty: 5,
            min: 3,
            unit: "cuộn",
          },
        ],
      },
    ],
  },
  {
    id: "D",
    name: "Rack D — Mạng & Dự phòng",
    capacity: 10,
    bins: [
      {
        code: "D-01",
        label: "Ô D-01: Switch & Cáp Cat6A",
        capacity: 10,
        items: [
          {
            sku: "SW-8P",
            name: "Switch Gigabit 8 Port",
            qty: 2,
            min: 2,
            unit: "cái",
          },
        ],
      },
    ],
  },
];

const SEED_LOGS = [
  {
    id: "LOG-01",
    type: "PICK",
    rack: "A-01",
    code: "CEVA08N-01011",
    name: "Lenovo ThinkPad Gen 7",
    qty: 1,
    actor: "Ms Trang",
    note: "Cấp phát Block A",
    time: "26/12 14:10",
  },
  {
    id: "LOG-02",
    type: "RETURN",
    rack: "C-01",
    code: "CEVA09S-0510",
    name: "Zebra DS2278",
    qty: 1,
    actor: "Rose",
    note: "Trả về kệ kiểm tra",
    time: "26/12 11:05",
  },
  {
    id: "LOG-03",
    type: "STATUS",
    rack: "-",
    code: "CEVA04P-03001",
    name: "Intel NUC 13 Pro",
    qty: 1,
    actor: "May Nguyen",
    note: "Chờ cấp phát → Đang sử dụng",
    time: "25/12 16:40",
  },
];

async function seedIfEmpty() {
  if ((await Account.countDocuments()) === 0) {
    await Account.create({
      username: "admin",
      password: "123456",
      fullName: "IT Admin",
      role: "admin",
    });
    await Account.create({
      username: "User1",
      password: "123456",
      fullName: "IT Test",
      role: "admin",
    });
  }
  if ((await Asset.countDocuments()) === 0) await Asset.insertMany(SEED_ASSETS);
  if ((await Rack.countDocuments()) === 0) await Rack.insertMany(SEED_RACKS);
  if ((await Log.countDocuments()) === 0) await Log.insertMany(SEED_LOGS);
}

function nowLabel() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Thiếu token xác thực" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res
      .status(401)
      .json({ message: "Token không hợp lệ hoặc đã hết hạn" });
  }
}

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "ITAsset & Rack API (MongoDB + JWT)",
    dbState:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.post("/api/v1/auth/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Vui lòng nhập tài khoản và mật khẩu" });
  }
  const account = await Account.findOne({ username, password }).lean();
  if (!account) {
    return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu" });
  }
  const token = jwt.sign(
    {
      username: account.username,
      role: account.role,
      fullName: account.fullName,
    },
    JWT_SECRET,
    { expiresIn: "7d" },
  );
  return res.json({
    token,
    user: {
      username: account.username,
      fullName: account.fullName,
      role: account.role,
    },
  });
});

app.get("/api/v1/auth/me", authMiddleware, async (req, res) => {
  const account = await Account.findOne({ username: req.user.username }).lean();
  if (!account) {
    return res.status(404).json({ message: "Không tìm thấy tài khoản" });
  }
  return res.json({
    username: account.username,
    fullName: account.fullName || account.fullname || account.username,
    role: account.role,
  });
});

app.get("/api/v1/assets", authMiddleware, async (req, res) => {
  const all = await Asset.find().sort({ _id: -1 }).lean();
  const counts = {};
  const limited = [];
  for (const item of all) {
    const typeKey = (item.name || "OTHER").toUpperCase();
    counts[typeKey] = (counts[typeKey] || 0) + 1;
    if (counts[typeKey] <= 5) {
      limited.push(item);
    }
  }
  res.json(limited);
});

app.get("/api/v1/assets/lookup/:code", authMiddleware, async (req, res) => {
  const val = (req.params.code || "").trim();
  if (!val) return res.status(400).json({ message: "Thiếu mã tìm kiếm" });
  const regex = new RegExp(
    `^${val.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
    "i",
  );
  const asset = await Asset.findOne({
    $or: [{ fixedCode: regex }, { code: regex }, { serial: regex }],
  }).lean();
  if (!asset) {
    return res.status(404).json({ message: `Mã không có: ${val}` });
  }
  res.json(asset);
});

app.put("/api/v1/assets/:code/status", authMiddleware, async (req, res) => {
  const { code } = req.params;
  const { status, actor } = req.body || {};
  const asset = await Asset.findOne({ code });
  if (!asset)
    return res.status(404).json({ message: "Không tìm thấy tài sản" });
  if (!STATUS_LABELS[status])
    return res.status(400).json({ message: "Trạng thái không hợp lệ" });

  const oldLabel = STATUS_LABELS[asset.status] || asset.status;
  const newLabel = STATUS_LABELS[status];
  const actorName = (actor || req.user.username || "admin").trim();

  asset.status = status;
  asset.holder = actorName;
  asset.updatedAt = "Vừa xong";
  if (status === "pending" && !asset.rackLoc) {
    asset.rackLoc = "A-01";
    asset.dept = "Kho IT";
  }
  if (status === "using") {
    asset.rackLoc = "";
  }
  await asset.save();

  await Log.create({
    id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
    type: "STATUS",
    rack: asset.rackLoc || "-",
    code: asset.code,
    name: asset.name,
    qty: 1,
    actor: actorName,
    note: `${oldLabel} → ${newLabel}`,
    time: nowLabel(),
  });

  res.json(asset);
});

app.get("/api/v1/racks", authMiddleware, async (req, res) => {
  const list = await Rack.find().sort({ id: 1 }).lean();
  res.json(list);
});

app.post("/api/v1/rack-transactions", authMiddleware, async (req, res) => {
  const { action, binId, itemCode, quantity = 1, actor, note } = req.body || {};
  if (!["PICK", "RETURN"].includes(action)) {
    return res.status(400).json({ message: "Action phải là PICK hoặc RETURN" });
  }

  const rack = await Rack.findOne({ "bins.code": binId });
  if (!rack)
    return res.status(404).json({ message: `Không tìm thấy ô kệ ${binId}` });

  const bin = rack.bins.find((b) => b.code === binId);
  const item = bin?.items.find((i) => i.sku === itemCode);
  if (!item)
    return res
      .status(404)
      .json({ message: `Không tìm thấy mã ${itemCode} trong ô ${binId}` });

  if (action === "PICK" && item.qty < quantity) {
    return res
      .status(400)
      .json({ message: `Ô ${binId} không đủ tồn kho ${item.name}` });
  }

  item.qty += action === "PICK" ? -quantity : quantity;
  await rack.save();

  const actorName = (actor || req.user.username || "admin").trim();
  const linkedAsset = await Asset.findOne({ code: item.sku });
  if (linkedAsset) {
    if (action === "PICK") {
      linkedAsset.rackLoc = "";
      linkedAsset.status = "using";
      linkedAsset.holder = actorName;
    } else {
      linkedAsset.rackLoc = binId;
      linkedAsset.status = "pending";
      linkedAsset.holder = `Kệ ${binId}`;
    }
    linkedAsset.updatedAt = "Vừa xong";
    await linkedAsset.save();
  }

  await Log.create({
    id: `LOG-${Math.floor(1000 + Math.random() * 8999)}`,
    type: action,
    rack: binId,
    code: item.sku,
    name: item.name,
    qty: quantity,
    actor: actorName,
    note:
      note || (action === "PICK" ? "Lấy thiết bị từ kệ" : "Trả thiết bị về kệ"),
    time: nowLabel(),
  });

  res.json({ ok: true, item });
});

app.get("/api/v1/logs", authMiddleware, async (req, res) => {
  const list = await Log.find().sort({ createdAt: -1 }).lean();
  res.json(list);
});

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB:", MONGODB_URI);
    await seedIfEmpty();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`ITAsset & Rack API listening on http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
