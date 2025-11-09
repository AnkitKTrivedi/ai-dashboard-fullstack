import mongoose from 'mongoose';

const MetricSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  metricName: { type: String, required: true, index: true },
  value: { type: Number, required: true },
  unit: { type: String },
  timestamp: { type: Date, default: () => new Date(), index: true }
});

MetricSchema.index({ timestamp: 1 });

export const Metric = mongoose.model('Metric', MetricSchema);
