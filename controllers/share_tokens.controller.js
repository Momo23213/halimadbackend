import {
  createShareToken, listShareTokens, resolveShareToken, deleteShareToken,
  createProductRequest, listProductRequests,
} from '../services/share_tokens.service.js';
import { getUserById } from '../services/auth.service.js';

// POST /api/share-tokens — créer un token (ambassadeur approuvé ou admin)
export async function createToken(req, res) {
  const { targetType, targetId, expiresInDays } = req.body;
  if (!targetType || !targetId) {
    return res.status(400).json({ message: 'targetType et targetId requis' });
  }
  if (!['boutique', 'produit'].includes(targetType)) {
    return res.status(400).json({ message: 'targetType doit être boutique ou produit' });
  }
  
  const currentUser = await getUserById(req.user.id);
  if (!currentUser) {
    return res.status(401).json({ message: 'Utilisateur introuvable' });
  }

  // Vérifier que l'utilisateur est ambassadeur approuvé ou admin
  if (currentUser.role !== 'admin' && currentUser.role !== 'ambassadeur') {
    return res.status(403).json({ message: 'Accès réservé aux ambassadeurs' });
  }
  if (currentUser.role === 'ambassadeur' && currentUser.status !== 'approuve') {
    return res.status(403).json({ message: 'Votre compte doit être approuvé pour partager des liens' });
  }
  const result = await createShareToken({
    userId: req.user.id,
    targetType,
    targetId,
    expiresInDays: expiresInDays || 30,
  });
  res.json(result);
}

// GET /api/share-tokens — liste des tokens de l'utilisateur
export async function listTokens(req, res) {
  const tokens = await listShareTokens(req.user.id);
  res.json(tokens);
}

// GET /api/share-tokens/:token/resolve — résoudre un token (public)
export async function resolveToken(req, res) {
  const result = await resolveShareToken(req.params.token);
  if (!result) return res.status(404).json({ message: 'Lien introuvable' });
  if (result.expired) return res.status(410).json({ message: 'Ce lien a expiré' });
  if (result.suspended) return res.status(403).json({ message: 'Ce lien n\'est plus actif' });
  res.json(result);
}

// DELETE /api/share-tokens/:id — supprimer un token
export async function deleteToken(req, res) {
  const deleted = await deleteShareToken(req.params.id, req.user.id);
  if (!deleted) return res.status(404).json({ message: 'Token introuvable' });
  res.json({ success: true });
}

// POST /api/product-requests — signaler un produit manquant
export async function createRequest(req, res) {
  const { description } = req.body;
  if (!description?.trim()) return res.status(400).json({ message: 'Description requise' });
  await createProductRequest({ description: description.trim(), buyerEmail: req.user?.email });
  res.json({ success: true });
}

// GET /api/product-requests — liste des demandes (admin uniquement)
export async function listRequests(req, res) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Accès refusé' });
  const requests = await listProductRequests();
  res.json(requests);
}
