import {generateKeyPairSync,sign} from 'node:crypto';
import {expect,it} from 'vitest';
import {address} from './browser/address.js';
import {canonicalBundlePayload,linuxCode,macCode,read,verifyRuleBundle} from './unix/desktop.mjs';

it('omits private path, query, user info and fragment',()=>{
  expect(address('https://someone@example.org/private?q=text#name')).toBe('https://example.org');
  for(const raw of ['about:blank','file:///tmp/file','not a url']) expect(address(raw)).toBe('');
});
it('requires encrypted root ancestry and excludes unrelated disks',()=>{
  const json=(devices:unknown[])=>JSON.stringify({blockdevices:devices});
  const root={type:'part',mountpoints:['/']};
  expect(linuxCode(json([{type:'crypt',children:[root]}]))).toBe('encrypted=1');
  expect(linuxCode(json([root,{type:'crypt',mountpoints:['/home']}]))).toBeNull();
  expect(linuxCode(json([]))).toBeNull();
});
it('maps FileVault signals without inferring status from errors',()=>{
  expect(macCode('FileVault is On.')).toBe('encrypted=1');
  expect(macCode('FileVault is Off.')).toBe('encrypted=0');
  expect(macCode('Unavailable')).toBeNull();
  expect(read('darwin',()=>{throw Error()})).toBeNull();
  expect(read('unsupported',()=>{throw Error()})).toBeNull();
});
it('accepts a valid Ed25519-signed rule bundle and rejects tampered, expired, or replayed bundles',()=>{
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const now=Date.UTC(2026,11,29,12,0,0);
  const future=new Date(now+3600_000).toISOString();
  const past=new Date(now-60_000).toISOString();

  const makeSignedBundle=(version:number,expiresAt:string,domains:string[],ips:string[])=>{
    const payload=canonicalBundlePayload({version,expiresAt,domains,ips});
    const signature=sign(null,Buffer.from(payload,'utf8'),privateKey).toString('base64');
    return {version,expiresAt,domains,ips,signature};
  };

  const valid=makeSignedBundle(5,future,['scam.example','kyc-trap.example'],['203.0.113.66']);
  const okRes=verifyRuleBundle(valid,publicKey,{currentVersion:4,now});
  expect(okRes.ok).toBe(true);
  expect(okRes).toMatchObject({version:5,domains:['kyc-trap.example','scam.example'],ips:['203.0.113.66']});

  const tampered={...valid,domains:['legit.example']};
  expect(verifyRuleBundle(tampered,publicKey,{currentVersion:4,now})).toEqual({ok:false,reason:'invalid_signature'});

  const expired=makeSignedBundle(6,past,['scam.example'],[]);
  expect(verifyRuleBundle(expired,publicKey,{currentVersion:4,now})).toEqual({ok:false,reason:'expired'});

  expect(verifyRuleBundle(valid,publicKey,{currentVersion:5,now})).toEqual({ok:false,reason:'replayed_version'});
  expect(verifyRuleBundle(valid,publicKey,{currentVersion:6,now})).toEqual({ok:false,reason:'replayed_version'});
});
it('validates Chrome MV3 declarativeNetRequest blocklist rules', async () => {
  const { readFileSync } = await import('node:fs');
  const manifest = JSON.parse(readFileSync('clients/browser/manifest.json', 'utf8'));
  const rules = JSON.parse(readFileSync('clients/browser/rules.json', 'utf8'));
  expect(manifest.manifest_version).toBe(3);
  expect(manifest.permissions).toContain('declarativeNetRequest');
  expect(rules.length).toBeGreaterThanOrEqual(3);
  expect(rules.every((r: { action?: { type?: string } }) => r.action?.type === 'block')).toBe(true);
});
