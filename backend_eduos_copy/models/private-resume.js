const mongoose = require('mongoose');
// simple metadata schema for uploaded files
const fileSchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  filename: { type: String, required: true },
  gridFsId: { type: mongoose.Schema.Types.ObjectId, required: true },
  size: { type: Number, required: true },
  mimeType: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
  uploadedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('PrivateResume', fileSchema);

