export {Peer} from 'peerjs';
import {toCanvas} from 'qrcode';
import jsQR from 'jsqr';
import {deflateSync,inflateSync} from 'fflate';
export function draw(canvas,code){
  const data=code.length===8?'ALUN.'+code:code.startsWith('ALUN1.')?'ALUN2.'+btoa(String.fromCharCode(...deflateSync(Uint8Array.from(atob(code.slice(6)),x=>x.charCodeAt(0))))):'ALUNROOM.'+code;
  return toCanvas(canvas,data,{margin:4,scale:6,errorCorrectionLevel:code.length===8?'H':'M'});
}
export function read(frame){
  const data=jsQR(frame.data,frame.width,frame.height,{inversionAttempts:'dontInvert'})?.data;
  if(!data)return null;
  if(/^ALUN\.[A-Z1-9][A-Z2-9]{7}$/.test(data))return data.slice(5);
  if(/^ALUNROOM\.[\w-]{12}$/.test(data))return data.slice(9);
  if(!data.startsWith('ALUN2.')||data.length>3000)throw Error();
  const bytes=inflateSync(Uint8Array.from(atob(data.slice(6)),x=>x.charCodeAt(0)),{out:new Uint8Array(12289)});
  if(bytes.length>12288)throw Error();
  return 'ALUN1.'+btoa(String.fromCharCode(...bytes));
}
