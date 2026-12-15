const CheckResult = require('../models/CheckResult');
const { checkMonitor } = require('../services/pingService');
const Monitor = require('../models/Monitor');

const notFound = () => Object.assign(new Error('Monitor not found'), { status: 404 });

exports.list = async (req, res, next) => {
  try {
    res.json(await Monitor.find().sort('-createdAt'));
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const monitor = await Monitor.create(req.body);
    res.status(201).json(monitor);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const monitor = await Monitor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!monitor) throw notFound();
    res.json(monitor);
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try {
    const monitor = await Monitor.findByIdAndDelete(req.params.id);
    if (!monitor) throw notFound();
        await CheckResult.deleteMany({ monitor: monitor._id });
    res.json({ message: 'Monitor deleted' });
  } catch (e) { next(e); }
};
exports.checkNow = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id);
    if (!monitor) throw notFound();
    res.json(await checkMonitor(monitor));
  } catch (e) { next(e); }
};

exports.history = async (req, res, next) => {
  try {
    const checks = await CheckResult.find({ monitor: req.params.id }).sort('-createdAt').limit(50);
    const total = await CheckResult.countDocuments({ monitor: req.params.id });
    const up = await CheckResult.countDocuments({ monitor: req.params.id, status: 'up' });
    res.json({ checks, uptimePercent: total ? +((up / total) * 100).toFixed(1) : null });
  } catch (e) { next(e); }
};