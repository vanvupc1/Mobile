const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: { type: String, default: 'IT Admin' },
    role: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

const assetSchema = new mongoose.Schema({
  stt: { type: Number },
  code: { type: String, required: true, unique: true },
  fixedCode: { type: String, default: '' },
  name: { type: String, required: true },
  specifications: { type: String, default: '' },
  serial: { type: String, default: '' },
  hostname: { type: String, default: 'N/A' },
  holder: { type: String, default: '' },
  dept: { type: String, default: '' },
  location: { type: String, default: '' },
  supplier: { type: String, default: '' },
  macLan: { type: String, default: '' },
  macWireless: { type: String, default: '' },
  connectWith: { type: String, default: '' },
  rackLoc: { type: String, default: '' },
  status: { type: String, enum: ['using', 'maintenance', 'pending', 'broken'], default: 'pending' },
  updatedAt: { type: String, default: 'Vừa xong' },
});

const binItemSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true },
    name: { type: String, required: true },
    qty: { type: Number, default: 0 },
    min: { type: Number, default: 1 },
    unit: { type: String, default: 'cái' },
  },
  { _id: false }
);

const binSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    label: { type: String, required: true },
    capacity: { type: Number, default: 6 },
    items: [binItemSchema],
  },
  { _id: false }
);

const rackSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  capacity: { type: Number, default: 12 },
  bins: [binSchema],
});

const logSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    type: { type: String, enum: ['PICK', 'RETURN', 'STATUS'], required: true },
    rack: { type: String, default: '-' },
    code: { type: String, required: true },
    name: { type: String, required: true },
    qty: { type: Number, default: 1 },
    actor: { type: String, default: 'admin' },
    note: { type: String, default: '' },
    time: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = {
  Account: mongoose.model('Account', accountSchema),
  Asset: mongoose.model('Asset', assetSchema),
  Rack: mongoose.model('Rack', rackSchema),
  Log: mongoose.model('Log', logSchema),
};
