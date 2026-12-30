// Server-side only. No public caller is enabled in the free release.
// The checkout service must resolve actual geometry, displayed text and colors
// from a trusted versioned design catalog before entering this code.
import {createHash} from 'node:crypto';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const schema=`CREATE TABLE IF NOT EXISTS logo_purchases (
  design_id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT UNIQUE NOT NULL,
  paid_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;
const normalized=s=>s.normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();
export function designKey({symbol,colors,name,tagline}){
 if(!Array.isArray(symbol)||!symbol.length||!Array.isArray(colors)||!colors.length||
    !colors.every(c=>/^#[0-9a-f]{6}$/i.test(c))||typeof name!=='string'||typeof tagline!=='string')throw new TypeError('Incomplete design');
 return digest(['studio-v1',digest(symbol),colors.map(c=>c.toLowerCase()),normalized(name),normalized(tagline)])
}
// Call only after server verification of a successful payment. A duplicate
// transaction for another order must not receive the artwork. Void or refund
// that order through the provider. Free exports never create a purchase.
export function recordVerifiedSale(db,design,orderId){
 if(typeof orderId!=='string'||!orderId.trim())throw Error('Verified order required');
 const key=designKey(design);
 const created=db.prepare('INSERT INTO logo_purchases(design_id,order_id) VALUES (?,?) ON CONFLICT DO NOTHING').run(key,orderId).changes;
 if(created===1)return 'issued';
 const previous=db.prepare('SELECT order_id FROM logo_purchases WHERE design_id=?').get(key);
 if(previous?.order_id===orderId)return 'already-issued';
 return 'blocked'
}

