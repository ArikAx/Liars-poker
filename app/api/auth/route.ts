import {sessionClient} from '../../../lib/supabase/server';
import {sameOrigin,validCredentials} from '../../../lib/request-guards';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'בקשה לא מורשית'},403);
 try{
  const text=await request.text();if(text.length>4096)return json({error:'בקשה גדולה מדי'},413);
  let input;try{input=JSON.parse(text);}catch{return json({error:'בקשה לא תקינה'},400);}
  if(!input||typeof input.action!=='string')return json({error:'פעולה לא תקינה'},400);
  const client=await sessionClient();
  if(input.action==='logout'){const {error}=await client.auth.signOut({scope:'local'});return error?json({error:'ההתנתקות נכשלה. נסה שוב.'},400):json({ok:true});}
  if(input.action==='forgot'){
   if(typeof input.email!=='string'||input.email.length>254||!input.email.includes('@'))return json({error:'יש להזין כתובת אימייל תקינה'},400);
   await client.auth.resetPasswordForEmail(input.email,{redirectTo:new URL('/auth/confirm',request.url).href});
   return json({message:'אם קיימת כתובת מתאימה וניתן לשלוח אליה, יישלח אליה קישור לאיפוס סיסמה.'});
  }
  if(input.action==='update-password'){
   const {data,error}=await client.auth.getUser();if(error||!data.user)return json({error:'קישור האיפוס פג. בקש קישור חדש.'},401);
   if(typeof input.password!=='string'||input.password.length<8||input.password.length>128)return json({error:'הסיסמה צריכה להכיל 8–128 תווים'},400);
   const result=await client.auth.updateUser({password:input.password});return result.error?json({error:'לא ניתן לעדכן את הסיסמה. נסה סיסמה אחרת.'},400):json({ok:true});
  }
  const action=input.action;
  if(!['login','signup'].includes(action)||!validCredentials(input))return json({error:'יש להזין אימייל תקין וסיסמה באורך 8–128 תווים'},400);
  if(action==='signup'){
   const {data,error}=await client.auth.signUp({email:input.email,password:input.password,options:{emailRedirectTo:new URL('/auth/confirm',request.url).href}});
   if(error)return json({error:error.status===429?'יותר מדי ניסיונות. המתן מעט ונסה שוב.':'ההרשמה לא הושלמה. בדוק את פרטי ההרשמה או נסה להתחבר לחשבון קיים.'},error.status===429?429:400);
   return data.session?json({ok:true}):json({message:'בדוק את האימייל ואשר את החשבון לפני הכניסה. אם החשבון כבר קיים, אפשר להתחבר או לאפס סיסמה.'});
  }
  const {error}=await client.auth.signInWithPassword({email:input.email,password:input.password});
  if(error)return json({error:error.status===429?'יותר מדי ניסיונות. המתן מעט ונסה שוב.':'לא ניתן להתחבר. בדוק את האימייל והסיסמה וודא שהחשבון אושר.'},error.status===429?429:400);
  return json({ok:true});
 }catch{return json({error:'שירות ההתחברות אינו זמין. יש לבדוק את הגדרות Supabase.'},503);}
}
