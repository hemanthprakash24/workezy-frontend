import {describe,it,expect} from 'vitest';
import {prepare,type Dashboard} from './handoff';
const paid:Dashboard={subscription:{active:true,expiresAt:'2030-01-01'},devices:[{id:'a',label:'Phone',kind:'mobile'}],enabled:[1,3,5]};
describe('consent handoff',()=>{
 it('keeps unknown settings absent and explicit negative signals',()=>{
   expect(prepare(paid,'a',5,'locked=0,encrypted=1',1).input).toEqual({locked:false,encrypted:true});
 });
 it('rejects unknown and duplicate settings',()=>{
   for(const code of ['locked=1,locked=0','bad=1','updates=true','__proto__=1'])expect(()=>prepare(paid,'a',5,code,1)).toThrow();
 });
 it('rejects inactive grants, unlisted devices and unavailable engines',()=>{
   expect(()=>prepare({...paid,subscription:null},'a',1,'hi',1)).toThrow();
   expect(()=>prepare(paid,'a',1,'hi',Date.parse('2030-01-01'))).toThrow();
   expect(()=>prepare(paid,'b',1,'hi',1)).toThrow();
   expect(()=>prepare({...paid,enabled:[]},'a',1,'hi',1)).toThrow();
 });
 it('keeps file paths private and bounds messages',()=>{
   expect(()=>prepare(paid,'a',3,'a/b',1)).toThrow();
   expect(()=>prepare(paid,'a',1,'x'.repeat(4097),1)).toThrow();
   expect(prepare(paid,'a',3,'letter.pdf',1).input).toEqual({fileName:'letter.pdf'});
 });
});
