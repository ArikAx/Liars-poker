import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
export function authConfig(){
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)throw new Error('AUTH_NOT_CONFIGURED');
  return {url,key};
}
// All callers are Route Handlers: they can persist refreshed session cookies.
export async function sessionClient(){
  const {url,key}=authConfig();const jar=await cookies();
  return createServerClient(url,key,{cookies:{getAll:()=>jar.getAll(),setAll(values){for(const {name,value,options} of values)jar.set(name,value,{...options,httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/'});}}});
}
export async function currentUserId(){
  const client=await sessionClient();const {data,error}=await client.auth.getClaims();
  return error?null:data?.claims?.sub||null;
}
