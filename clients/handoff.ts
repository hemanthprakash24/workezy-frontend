export interface Dashboard {
  subscription: {active:boolean; expiresAt:string} | null;
  devices: {id:string; label:string; kind:'computer'|'mobile'}[];
  enabled: number[];
}
export type Request = {engine:number; deviceId:string; input:Record<string,string|boolean>};
export function prepare(data:Dashboard,deviceId:string,engine:number,raw:string,now=Date.now()):Request {
  if (!data.subscription?.active || !(Date.parse(data.subscription.expiresAt)>now)
      || !data.enabled.includes(engine) || !data.devices.some(d=>d.id===deviceId)) {
    throw new Error('Check your paid coverage, policy and device enrolment.');
  }
  const value=raw.trim();
  if (!value) throw new Error('Provide content for this check.');
  const input:Request['input']={};
  if (engine===1 && value.length<=4096) input.text=value;
  else if (engine===3 && value.length<=255 && !/[\\/]/.test(value)) input.fileName=value;
  else if (engine===5 && value.length<=64) {
    for (const part of value.split(',')) {
      const m=/^(encrypted|locked|updates)=(0|1)$/.exec(part);
      if (!m || m[1] in input) throw new Error('Paste the device settings code exactly as displayed.');
      input[m[1]]=m[2]==='1';
    }
  } else throw new Error('Check the input length and format.');
  return {deviceId,engine,input};
}
