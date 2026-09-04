import crypto from 'crypto';
import { query } from '../db.js';

export async function createShareToken({ userId, targetType, targetId, expiresInDays = 30 }) {
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

  await query(
    `INSERT INTO share_tokens (user_id, token, target_type, target_id, expires_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [userId, token, targetType, targetId, expiresAt.toISOString()]
  );
  return { token, expiresAt };
}

export async function listShareTokens(userId) {
  const { rows } = await query(
    `SELECT id, token, target_type, target_id, expires_at, created_at
     FROM share_tokens WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
  return rows.map(r => ({
    id: r.id,
    token: r.token,
    targetType: r.target_type,
    targetId: r.target_id,
    expiresAt: r.expires_at,
    createdAt: r.created_at,
    expired: new Date(r.expires_at) < new Date(),
  }));
}

export async function resolveShareToken(token) {
  const { rows } = await query(
    `SELECT st.*, u.ref_code, u.email as user_email, u.status as user_status
     FROM share_tokens st
     JOIN users u ON u.id = st.user_id
     WHERE st.token = $1`,
    [token]
  );
  if (!rows.length) return null;
  const row = rows[0];
  if (new Date(row.expires_at) < new Date()) return { expired: true };
  if (row.user_status !== 'approuve') return { suspended: true };

  let restaurantId = row.target_id;
  let dishId = null;

  if (row.target_type === 'produit' || row.target_type === 'dish') {
    dishId = row.target_id;
    const { rows: dishRows } = await query(`SELECT merchant_id FROM items WHERE id = $1`, [dishId]);
    if (dishRows.length) {
      restaurantId = dishRows[0].merchant_id;
    }
  }

  return {
    targetType: row.target_type,
    targetId: row.target_id,
    restaurantId,
    dishId,
    refCode: row.ref_code || row.user_email,
    expiresAt: row.expires_at,
  };
}

export async function deleteShareToken(id, userId) {
  const { rowCount } = await query(
    `DELETE FROM share_tokens WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return rowCount > 0;
}

// Product requests
export async function createProductRequest({ description, buyerEmail }) {
  await query(
    `INSERT INTO product_requests (description, buyer_email) VALUES ($1, $2)`,
    [description, buyerEmail || null]
  );
}

export async function listProductRequests() {
  const { rows } = await query(
    `SELECT id, description, buyer_email, created_at FROM product_requests ORDER BY created_at DESC`
  );
  return rows.map(r => ({
    id: r.id,
    description: r.description,
    buyerEmail: r.buyer_email,
    createdAt: r.created_at,
  }));
}
