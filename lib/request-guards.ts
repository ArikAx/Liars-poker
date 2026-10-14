export function sameOrigin(request:Request){
 const url=new URL(request.url);
 // Next's internal URL can use localhost. Host is preserved by the hosting
 // gateway and cannot be set by a cross-origin browser fetch.
 const host=request.headers.get('host')||url.host;
 return request.headers.get('origin')===url.protocol+'//'+host;
}
export function validCredentials(value:unknown):value is {email:string;password:string}{
 if(!value||typeof value!=='object')return false;
 const v=value as Record<string,unknown>;
 return typeof v.email==='string'&&v.email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)&&typeof v.password==='string'&&v.password.length>=8&&v.password.length<=128;
}
