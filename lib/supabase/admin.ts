import 'server-only';
import {createClient} from '@supabase/supabase-js';
export function adminClient(){
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SECRET_KEY;
  if(!url||!key)throw Error('DATABASE_NOT_CONFIGURED');
  return createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
}
