import type {NextConfig} from 'next';

const responseHeaders=[
 {key:'X-Content-Type-Options',value:'nosniff'},
 {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
 {key:'Content-Security-Policy',value:"frame-ancestors 'none'; base-uri 'self'; object-src 'none'"},
 {key:'X-Frame-Options',value:'DENY'},
];

const nextConfig:NextConfig={
 reactStrictMode:true,
 poweredByHeader:false,
 outputFileTracingIncludes:{'/*':['./catalog-release.json']},
 async headers(){
  return [
   {source:'/:path*',headers:responseHeaders},
   {source:'/owner/:path*',headers:[{key:'Referrer-Policy',value:'no-referrer'}]},
   {source:'/api/owner/:path*',headers:[{key:'Referrer-Policy',value:'no-referrer'}]},
  ];
 },
};
nextConfig.env={...(nextConfig.env??{}),...{"CATALOG_DATA_MODE":"public_release","CATALOG_OWNER_MODE":"disabled","CATALOG_REVIEW_MODE":"disabled","CATALOG_PUBLIC_FILE":"","KASHOUROKU_FEEDBACK_FORM_URL":"https://docs.google.com/forms/d/e/1FAIpQLSf__uiKF6mvFKQ0dZVMHUzt7Eolugu8mMd1s_ptZCwbevFshQ/viewform"}};
export default nextConfig;
