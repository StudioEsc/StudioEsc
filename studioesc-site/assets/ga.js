/* Googleアナリティクス。測定IDを入れると、studio-esc.com 上でだけ動く。 */
const GA_ID='G-HRFEE1J2ZL';
if(GA_ID&&/^(www\.)?studio-esc\.com$/.test(location.hostname)){
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.append(s);
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA_ID);
}
