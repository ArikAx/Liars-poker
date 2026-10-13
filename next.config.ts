import type {NextConfig} from 'next';
const config:NextConfig={
 poweredByHeader:false,
 async headers(){return [
  {source:'/sw.js',headers:[{key:'Cache-Control',value:'no-cache, no-store, must-revalidate'},{key:'Service-Worker-Allowed',value:'/'}]},
  {source:'/manifest.webmanifest',headers:[{key:'Cache-Control',value:'public, max-age=0, must-revalidate'}]},
  {source:'/api/:path*',headers:[{key:'Cache-Control',value:'private, no-store'}]},
  {source:'/auth/:path*',headers:[{key:'Referrer-Policy',value:'no-referrer'}]}
 ]}
};
export default config;
