import {act,view,type Game} from '../../../lib/game';
import {currentUserId} from '../../../lib/supabase/server';
import {adminClient} from '../../../lib/supabase/admin';
import {sameOrigin} from '../../../lib/request-guards';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
function unavailable(){return json({error:'השולחן אינו זמין כרגע. יש לבדוק את הגדרות Supabase ואת יצירת מסד הנתונים.'},503);}
export async function GET(){
 try{
  const id=await currentUserId();if(!id)return json({error:'יש להתחבר כדי לשחק'},401);
  const {data,error}=await adminClient().from('game_state').select('body,version').eq('id',1).single();
  if(error||!data)return unavailable();
  return json({game:view(data.body as Game,id),me:id});
 }catch{return unavailable();}
}
export async function POST(request:Request){
 if(!sameOrigin(request))return json({error:'בקשה לא מורשית'},403);
 let id:string|null;
 try{id=await currentUserId();}catch{return unavailable();}
 if(!id)return json({error:'יש להתחבר'},401);
 let action:Record<string,unknown>;
 try{const raw=await request.text();if(raw.length>4096)return json({error:'בקשה גדולה מדי'},413);action=JSON.parse(raw);if(!action||typeof action.type!=='string'||!Number.isSafeInteger(action.rev))return json({error:'פעולה לא תקינה'},400);}catch{return json({error:'בקשה לא תקינה'},400);}
 try{
  const db=adminClient();const {data,error}=await db.from('game_state').select('body,version').eq('id',1).single();
  if(error||!data)return unavailable();
  const game=data.body as Game;
  if(action.rev!==game.rev)return json({error:'השולחן התעדכן. נסה שוב.'},409);
  try{act(game,id,action);}catch(e){return json({error:e instanceof Error?e.message:'פעולה לא תקינה'},400);}
  const {data:updated,error:updateError}=await db.from('game_state').update({body:game,version:data.version+1}).eq('id',1).eq('version',data.version).select('id');
  if(updateError)return unavailable();
  if(!updated?.length)return json({error:'השולחן התעדכן. נסה שוב.'},409);
  return json({game:view(game,id),me:id});
 }catch{return unavailable();}
}
