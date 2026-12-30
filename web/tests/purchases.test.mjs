import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {schema,recordVerifiedSale,designKey} from '../purchases.mjs';
test('one verified buyer for a symbol, colors and text',()=>{
 const db=new DatabaseSync(':memory:');db.exec(schema);
 const a={symbol:[[[0,0],[1,2],[0,1]]],colors:['#CC1234','#010203','#ffffff'],name:'Lime',tagline:'Green Farm'};
 const b={...a,font:'Other',spacing:5,colors:['#cc1234','#010203','#FFFFFF'],name:'LIME ',tagline:'green  farm'};
 assert.equal(designKey(a),designKey(b));
 assert.equal(recordVerifiedSale(db,a,'first'),'issued');
 assert.equal(recordVerifiedSale(db,b,'first'),'already-issued');
 assert.equal(recordVerifiedSale(db,b,'second'),'blocked');
 for(const [i,change] of [{symbol:[[[0,0],[1,3],[0,1]]]},{colors:['#ce5555','#010203','#ffffff']},{name:'Mint'},{tagline:'New farm'}].entries()){
  const next={...a,...change};assert.notEqual(designKey(a),designKey(next));
  assert.equal(recordVerifiedSale(db,next,'first'),'blocked');
  assert.equal(recordVerifiedSale(db,next,'next-'+i),'issued')
 }
 db.close()
})

