import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

// A positive result needs evidence of encryption. Missing evidence stays unknown.
export function linuxCode(json){
    const devices=JSON.parse(json).blockdevices;
    function complete(node,encrypted){
        const cipher=encrypted||node.type==='crypt';
        if(node.mountpoints?.includes('/')) return [cipher];
        return (node.children||[]).flatMap(child=>complete(child,cipher));
    }
    const paths=devices.flatMap(node=>complete(node,false));
    return paths.length && paths.every(Boolean)?'encrypted=1':null;
}
export function macCode(text){
    if (/^FileVault is On\.?$/m.test(text)) return 'encrypted=1';
    if (/^FileVault is Off\.?$/m.test(text)) return 'encrypted=0';
    return null;
}
export function read(platform,execute){
    try {
        const options={timeout:5000,maxBuffer:1024*1024,encoding:'utf8',env:{LC_ALL:'C'}};
        if(platform==='linux')return linuxCode(execute('/usr/bin/lsblk',['--json','--tree','--output','TYPE,MOUNTPOINTS'],options));
        if(platform==='darwin')return macCode(execute('/usr/bin/fdesetup',['status'],options));
    } catch { return null; }
    return null;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
    if(process.argv[2]!=='--read-settings') {
        console.log('Use --read-settings to read root disk encryption locally. No device names or files are sent.');
    } else {
        const result=read(process.platform,execFileSync);
        if(result)console.log('Paste into Workezzy > CyberShield > Devices for an authorized paid check:',result);
        else console.log('Encryption setting unavailable. No assessment performed.');
    }
}
