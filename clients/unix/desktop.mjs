import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash,createPublicKey,createSign,generateKeyPairSync,sign as cryptoSign,verify as cryptoVerify} from 'node:crypto';
import https from 'node:https';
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

function derLength(len){
    if(len<128)return Buffer.from([len]);
    const bytes=[];
    let n=len;
    while(n>0){bytes.unshift(n&0xff);n>>=8;}
    return Buffer.from([0x80|bytes.length,...bytes]);
}
function derTag(tag,content){
    return Buffer.concat([Buffer.from([tag]),derLength(content.length),content]);
}
function derSeq(...items){return derTag(0x30,Buffer.concat(items));}
function derSet(...items){return derTag(0x31,Buffer.concat(items));}
function derInt(buf){
    const b=buf[0]&0x80?Buffer.concat([Buffer.from([0]),buf]):buf;
    return derTag(0x02,b);
}
function derBitString(buf){return derTag(0x03,Buffer.concat([Buffer.from([0]),buf]));}
function derOid(nums){
    const out=[nums[0]*40+nums[1]];
    for(let i=2;i<nums.length;i++){
        let v=nums[i];
        const seg=[v&0x7f];
        while((v>>=7)>0)seg.unshift((v&0x7f)|0x80);
        out.push(...seg);
    }
    return derTag(0x06,Buffer.from(out));
}
function derUtcTime(date){
    const pad=n=>String(n).padStart(2,'0');
    const s=`${String(date.getUTCFullYear()).slice(-2)}${pad(date.getUTCMonth()+1)}${pad(date.getUTCDate())}${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
    return derTag(0x17,Buffer.from(s,'ascii'));
}
function createSelfSignedLocalhostCert(){
    const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
    const spki=publicKey.export({type:'spki',format:'der'});
    const keyPem=privateKey.export({type:'pkcs8',format:'pem'});
    const ecdsaSha256Oid=derSeq(derOid([1,2,840,10045,4,3,2]));
    const cn=derSeq(derSet(derSeq(derOid([2,5,4,3]),derTag(0x0c,Buffer.from('localhost','utf8')))));
    const now=Date.now();
    const validity=derSeq(derUtcTime(new Date(now-60_000)),derUtcTime(new Date(now+3600_000)));
    const sanExt=derSeq(
        derOid([2,5,29,17]),
        derTag(0x04,derSeq(
            derTag(0x82,Buffer.from('localhost','ascii')),
            derTag(0x87,Buffer.from([127,0,0,1]))
        ))
    );
    const tbs=derSeq(
        derTag(0xa0,derInt(Buffer.from([2]))),
        derInt(Buffer.from([1])),
        ecdsaSha256Oid,
        cn,
        validity,
        cn,
        spki,
        derTag(0xa3,derSeq(sanExt))
    );
    const signer=createSign('SHA256');
    signer.update(tbs);
    const sig=signer.sign(privateKey);
    const certDer=derSeq(tbs,ecdsaSha256Oid,derBitString(sig));
    const b64=certDer.toString('base64').match(/.{1,64}/g).join('\n');
    const certPem=`-----BEGIN CERTIFICATE-----\n${b64}\n-----END CERTIFICATE-----\n`;
    return {keyPem,certPem};
}

export function validateHttpsEndpointUrl(rawUrl){
    try{
        const u=new URL(rawUrl);
        if(u.protocol!=='https:')return {ok:false,reason:'https_required'};
        if(!u.hostname)return {ok:false,reason:'missing_host'};
        return {ok:true,origin:u.origin};
    }catch{
        return {ok:false,reason:'invalid_url'};
    }
}

export async function runSelfTest(){
    // 1. macOS/Linux posture checks
    const linuxEncryptedJson=JSON.stringify({blockdevices:[{type:'crypt',children:[{type:'part',mountpoints:['/']}]}]});
    const linuxUnencryptedJson=JSON.stringify({blockdevices:[{type:'part',mountpoints:['/']}]});
    assert.equal(linuxCode(linuxEncryptedJson),'encrypted=1');
    assert.equal(linuxCode(linuxUnencryptedJson),null);
    assert.equal(read('linux',()=>linuxEncryptedJson),'encrypted=1');
    assert.equal(macCode('FileVault is On.'),'encrypted=1');
    assert.equal(macCode('FileVault is Off.'),'encrypted=0');
    assert.equal(macCode('Unavailable'),null);
    assert.equal(read('darwin',()=>'FileVault is On.'),'encrypted=1');
    assert.equal(read('darwin',()=>{throw new Error('fdesetup missing');}),null);
    assert.equal(read('win32',()=>'FileVault is On.'),null);

    // 2. Signed rule bundle verification
    const {publicKey,privateKey}=generateKeyPairSync('ed25519');
    const now=Date.UTC(2026,11,30,12,0,0);
    const future=new Date(now+3600_000).toISOString();
    const past=new Date(now-60_000).toISOString();
    const makeBundle=(version,expiresAt,domains,ips)=>{
        const payload=canonicalBundlePayload({version,expiresAt,domains,ips});
        const digestSha256=createHash('sha256').update(payload,'utf8').digest('hex');
        const signature=cryptoSign(null,Buffer.from(payload,'utf8'),privateKey).toString('base64');
        return {version,expiresAt,domains,ips,digestSha256,signature};
    };
    const valid=makeBundle(5,future,['scam.example','kyc-trap.example'],['203.0.113.66']);
    const verified=verifyRuleBundle(valid,publicKey,{currentVersion:4,now});
    assert.equal(verified.ok,true);
    assert.deepEqual(verified.domains,['kyc-trap.example','scam.example']);
    assert.equal(verifyRuleBundle({...valid,domains:['tampered.example']},publicKey,{currentVersion:4,now}).reason,'digest_mismatch');
    assert.equal(verifyRuleBundle({...valid,digestSha256:undefined,domains:['tampered.example']},publicKey,{currentVersion:4,now}).reason,'invalid_signature');
    assert.equal(verifyRuleBundle(makeBundle(6,past,['scam.example'],[]),publicKey,{currentVersion:4,now}).reason,'expired');
    assert.equal(verifyRuleBundle(valid,publicKey,{currentVersion:5,now}).reason,'replayed_version');

    // 3. Local HTTPS endpoint validation
    assert.equal(validateHttpsEndpointUrl('http://example.com/health').ok,false);
    assert.equal(validateHttpsEndpointUrl('not-a-url').ok,false);
    assert.equal(validateHttpsEndpointUrl('https://127.0.0.1:8443/health').ok,true);

    const {keyPem,certPem}=createSelfSignedLocalhostCert();
    const server=https.createServer({key:keyPem,cert:certPem},(req,res)=>{
        if(req.url==='/health'){
            res.writeHead(200,{'Content-Type':'application/json'});
            res.end(JSON.stringify({ok:true,service:'cybershield-unix-companion'}));
            return;
        }
        res.writeHead(404);
        res.end();
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    try{
        const {port}=server.address();
        const endpointUrl=`https://127.0.0.1:${port}/health`;
        assert.equal(validateHttpsEndpointUrl(endpointUrl).ok,true);
        const response=await new Promise((resolve,reject)=>{
            const req=https.request(endpointUrl,{method:'GET',ca:certPem,servername:'localhost',rejectUnauthorized:true},res=>{
                let data='';
                res.setEncoding('utf8');
                res.on('data',chunk=>{data+=chunk;});
                res.on('end',()=>resolve({statusCode:res.statusCode,body:JSON.parse(data)}));
            });
            req.on('error',reject);
            req.end();
        });
        assert.equal(response.statusCode,200);
        assert.equal(response.body.ok,true);
    }finally{
        server.closeAllConnections?.();
        server.close();
    }

    return {
        ok:true,
        checks:{
            postureChecks:'pass',
            ruleBundleVerification:'pass',
            httpsEndpointValidation:'pass',
        },
    };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
    if(process.argv[2]==='--self-test'){
        const summary=await runSelfTest();
        console.log(JSON.stringify(summary));
    }else if(process.argv[2]!=='--read-settings') {
        console.log('Use --read-settings to read root disk encryption locally. No device names or files are sent.');
    } else {
        const result=read(process.platform,execFileSync);
        if(result)console.log('Paste into Workezzy > CyberShield > Devices for an authorized paid check:',result);
        else console.log('Encryption setting unavailable. No assessment performed.');
    }
}
