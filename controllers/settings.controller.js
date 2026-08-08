import {
  getSettings as getSettingsService,
  updateSettings as updateSettingsService,
} from '../services/settings.service.js';

export async function getSettings(req, res) {
  const settings = await getSettingsService();
  res.json(settings);
}

export async function updateSettings(req, res) {
  const updated = await updateSettingsService(req.body);
  res.json(updated);
}
