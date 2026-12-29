import {expect,it} from 'vitest';
import {address} from './browser/address.js';
import {linuxCode,macCode,read} from './unix/desktop.mjs';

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
