'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>};
export default function PwaInstall(){
  const [installed,setInstalled]=useState(false),[open,setOpen]=useState(false),[ios,setIos]=useState(false),[promptEvent,setPromptEvent]=useState<InstallEvent|null>(null),[message,setMessage]=useState('');
  const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const media=window.matchMedia('(display-mode: standalone)');
    const detect=()=>setInstalled(media.matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone));detect();
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
    const before=(e:Event)=>{e.preventDefault();setPromptEvent(e as InstallEvent)};
    const added=()=>{setInstalled(true);setPromptEvent(null);setOpen(false)};
    window.addEventListener('beforeinstallprompt',before);window.addEventListener('appinstalled',added);media.addEventListener('change',detect);
    if('serviceWorker' in navigator&&window.isSecureContext){navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{/* Installation instructions remain available if the browser blocks SWs. */});}
    return()=>{window.removeEventListener('beforeinstallprompt',before);window.removeEventListener('appinstalled',added);media.removeEventListener('change',detect)};
  },[]);
  useEffect(()=>{if(open)dialog.current?.showModal()},[open]);
  function close(){dialog.current?.close();setOpen(false);trigger.current?.focus()}
  async function install(){setMessage('');if(promptEvent){try{await promptEvent.prompt();const choice=await promptEvent.userChoice;if(choice.outcome==='accepted'){setMessage('הבקשה נשלחה לדפדפן. לאחר ההתקנה יופיע אייקון במסך הבית.')}}catch{setMessage('אפשר להתקין דרך תפריט הדפדפן.')}finally{setPromptEvent(null)}}else setOpen(true)}
  async function copy(){try{await navigator.clipboard.writeText(window.location.origin+'/');setMessage('הקישור הועתק. פתח אותו ב־Safari או Chrome.')}catch{setMessage('העתק את כתובת המשחק המוצגת למטה.')}}
  if(installed)return null;
  return <><button ref={trigger} className="plain install-button" onClick={install} aria-label="התקנת פוקר שקרני כאפליקציה">＋ התקנה</button>{open&&createPortal(<dialog ref={dialog} className="install-dialog" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}><div className="install-content"><button className="close" autoFocus onClick={close}>✕ סגירה</button><img className="install-icon" src="/icons/icon-192.png" alt=""/><h2>פוקר שקרני, במסך הבית שלך</h2><p>אייקון משלך ופתיחה בחלון אפליקציה.</p>{ios?<ol><li>פתח את המשחק ב־<strong>Safari</strong>.</li><li>לחץ על <strong>שיתוף</strong> ואז <strong>הוסף למסך הבית</strong>.</li><li>אם מופיע ״פתח כיישום אינטרנט״, השאר אותו פעיל ולחץ <strong>הוסף</strong>.</li></ol>:<ol><li>פתח את הקישור ב־<strong>Chrome או Edge</strong>.</li><li>בתפריט הדפדפן בחר <strong>התקנת אפליקציה</strong> או <strong>הוספה למסך הבית</strong>.</li><li>אשר והפעל מהאייקון החדש.</li></ol>}<p className="install-hint">פתחת מתוך ChatGPT? העתק את הקישור ופתח אותו בדפדפן. לאחר ההתקנה ייתכן שתידרש כניסה מחדש לחשבון.</p><div className="install-actions"><button className="primary" onClick={copy}>העתק קישור למשחק</button>{promptEvent&&<button className="outline" onClick={install}>התקן עכשיו</button>}</div><input className="install-url" readOnly aria-label="כתובת המשחק" value={typeof window!=='undefined'?window.location.origin+'/':''} onFocus={e=>e.target.select()}/><small>משחק אונליין דורש חיבור לאינטרנט.</small><p role="status">{message}</p></div></dialog>,document.body)}</>;
}
