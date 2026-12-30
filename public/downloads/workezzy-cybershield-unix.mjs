import {execFileSync} from 'node:child_process';
import {createHash,createPublicKey,verify as cryptoVerify} from 'node:crypto';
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

function normalizeList(items,lowercase){
    if(!Array.isArray(items))return [];
    const seen=new Set();
    for(const item of items){
        if(typeof item!=='string')continue;
        const cleaned=lowercase?item.trim().toLowerCase():item.trim();
        if(cleaned)seen.add(cleaned);
    }
    return [...seen].sort();
}

export function canonicalBundlePayload(bundle){
    const version=bundle?.version;
    const expiresAt=typeof bundle?.expiresAt==='string'?bundle.expiresAt.trim():'';
    const domains=normalizeList(bundle?.domains,true);
    const ips=normalizeList(bundle?.ips,false);
    return `${version}|${expiresAt}|${domains.join(',')}|${ips.join(',')}`;
}

function decodeSignature(sig){
    if(Buffer.isBuffer(sig))return sig;
    if(typeof sig!=='string'||!sig.trim())return null;
    const trimmed=sig.trim();
    if(/^[0-9a-fA-F]{128}$/.test(trimmed))return Buffer.from(trimmed,'hex');
    return Buffer.from(trimmed,'base64');
}

export function verifyRuleBundle(bundle,publicKeyInput,options={}){
    if(!bundle||typeof bundle!=='object')return {ok:false,reason:'invalid_bundle'};
    const {version,expiresAt,signature,digestSha256}=bundle;
    if(!Number.isInteger(version)||version<1)return {ok:false,reason:'invalid_version'};
    const currentVersion=Number.isInteger(options.currentVersion)?options.currentVersion:0;
    if(version<=currentVersion)return {ok:false,reason:'replayed_version'};

    if(typeof expiresAt!=='string'||!expiresAt.trim())return {ok:false,reason:'invalid_expiry'};
    const expiryMs=Date.parse(expiresAt);
    const nowMs=typeof options.now==='number'?options.now:Date.now();
    if(!Number.isFinite(expiryMs)||expiryMs<=nowMs)return {ok:false,reason:'expired'};

    const domains=normalizeList(bundle.domains,true);
    const ips=normalizeList(bundle.ips,false);
    const payload=canonicalBundlePayload({version,expiresAt:expiresAt.trim(),domains,ips});
    const computedSha256=createHash('sha256').update(payload,'utf8').digest('hex');
    if(typeof digestSha256==='string'&&digestSha256.trim()&&digestSha256.trim().toLowerCase()!==computedSha256){
        return {ok:false,reason:'digest_mismatch'};
    }

    const sigBuf=decodeSignature(signature);
    if(!sigBuf||sigBuf.length!==64)return {ok:false,reason:'invalid_signature'};

    try{
        const key=typeof publicKeyInput==='string'?createPublicKey(publicKeyInput):publicKeyInput;
        const verified=cryptoVerify(null,Buffer.from(payload,'utf8'),key,sigBuf);
        if(!verified)return {ok:false,reason:'invalid_signature'};
    }catch{
        return {ok:false,reason:'invalid_signature'};
    }

    return {ok:true,version,expiresAt:expiresAt.trim(),domains,ips,digestSha256:computedSha256};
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
