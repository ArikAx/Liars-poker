import {NextResponse} from 'next/server';
import {sessionClient} from '../../../lib/supabase/server';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const url=new URL(request.url),token_hash=url.searchParams.get('token_hash'),type=url.searchParams.get('type');
 try{
  const client=await sessionClient();
  if(token_hash&&(type==='email'||type==='signup'||type==='recovery')){
   const {error}=await client.auth.verifyOtp({token_hash,type});
   if(!error)return NextResponse.redirect(new URL(type==='recovery'?'/login?reset=1':'/',url.origin),{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
  }
 }catch{/* Present a useful retry screen without exposing credentials. */}
 return NextResponse.redirect(new URL('/login?error=confirmation',url.origin),{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
}
