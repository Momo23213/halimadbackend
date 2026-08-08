import { Setting } from '../models/index.js';

function mapSettings(dbSettings) {
  return {
    whatsappPrincipal: dbSettings.whatsapp_principal,
    whatsappSecours: dbSettings.whatsapp_secours,
    messageAuto: dbSettings.message_auto,
    feeLivreurGNF: dbSettings.frais_livraison_gnf,
    commissionHalimadPct: Number(dbSettings.commission_halimad_pct),
    commissionAmbassadeurPct: Number(dbSettings.commission_ambassadeur_pct),
    orangeMoneyNumber: dbSettings.om_number,
    supportWhatsapp: dbSettings.support_whatsapp,
    zonesLivraison: typeof dbSettings.zones_livraison === 'string' ? JSON.parse(dbSettings.zones_livraison) : dbSettings.zones_livraison,
    whatsappMode: dbSettings.whatsapp_mode,
    whatsappAgents: typeof dbSettings.whatsapp_agents === 'string' ? JSON.parse(dbSettings.whatsapp_agents) : dbSettings.whatsapp_agents,
    deliveryFeeGNF: dbSettings.delivery_fee_gnf,
    freeDeliveryThresholdGNF: dbSettings.free_delivery_threshold_gnf,
  };
}

export async function getSettings() {
  const settings = await Setting.findOne();
  if (!settings) {
    throw new Error('Paramètres non initialisés.');
  }
  return mapSettings(settings);
}

export async function updateSettings(body) {
  const fields = {
    whatsapp_principal: body.whatsappPrincipal,
    whatsapp_secours: body.whatsappSecours,
    message_auto: body.messageAuto,
    frais_livraison_gnf: body.feeLivreurGNF,
    commission_halimad_pct: body.commissionHalimadPct,
    commission_ambassadeur_pct: body.commissionAmbassadeurPct,
    om_number: body.orangeMoneyNumber,
    support_whatsapp: body.supportWhatsapp,
    zones_livraison: body.zonesLivraison,
    whatsapp_mode: body.whatsappMode,
    whatsapp_agents: body.whatsappAgents,
    delivery_fee_gnf: body.deliveryFeeGNF,
    free_delivery_threshold_gnf: body.freeDeliveryThresholdGNF,
  };

  const updates = Object.entries(fields).filter(([, value]) => value !== undefined);
  if (updates.length === 0) {
    throw Object.assign(new Error('Aucune valeur à mettre à jour.'), { status: 400 });
  }

  const updateObj = Object.fromEntries(updates);

  await Setting.update(updateObj, { where: { id: true } });
  
  const settings = await Setting.findOne();
  return mapSettings(settings);
}
