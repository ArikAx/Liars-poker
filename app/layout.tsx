import './globals.css';
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#101817'};
export const metadata={applicationName:'פוקר שקרני',appleWebApp:{capable:true,title:'פוקר שקרני',statusBarStyle:'black-translucent'},icons:{icon:'/icons/icon-192.png',apple:'/icons/apple-touch-icon.png'},title:'פוקר שקרני | השולחן',description:'משחק קלפים חברתי ל־2–10 שחקנים. להעלות, להאמין או לקרוא שקרן.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="he" dir="rtl"><head><link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials"/></head><body>{children}</body></html>}
