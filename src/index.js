import { installProtection } from './browser.js';
export const agents = Object.freeze({training:['GPTBot','ClaudeBot','CCBot','Bytespider','Amazonbot','Meta-ExternalAgent','anthropic-ai','cohere-ai','Diffbot'], search:['OAI-SearchBot','Claude-SearchBot','PerplexityBot'], personal:['ChatGPT-User','Claude-User','Perplexity-User','Meta-ExternalFetcher'], downloaders:['SaveWeb2Zip','HTTrack','WebCopier','WebZIP','SiteSucker','Website Downloader','Scrapy','Offline Explorer'], robotsOnly:['Google-Extended','Applebot-Extended']});
const defaults = {training:true, search:false, personal:true, downloaders:true, robotsOnly:true};
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createGuard(options = {}) {
  const policy = {...defaults,...options.policy};
  const names = Object.entries(agents).filter(([k])=>policy[k] && k!=='robotsOnly').flatMap(([,v])=>v).concat(options.extraAgents || []).filter(Boolean);
  const paths = options.excludedPaths || [];
  const excluded = path => paths.some(p=>path===p || path.startsWith(p.endsWith('/')?p:p+'/'));
  const classify = (ua='',path='/') => !excluded(path) && names.some(n=>ua.toLowerCase().includes(n.toLowerCase())) ? 'block' : 'allow';
  const headers = {'TDM-Reservation':'1','X-Robots-Tag':'noai, noimageai'};
  const brand = escape(options.brand || 'This website');
  const blockedHtml = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Access restricted · ${brand}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101116;color:#eee;font:16px/1.6 system-ui}main{max-width:480px;margin:20px;padding:32px;border:1px solid #343744;border-radius:16px;background:#191b24}h1{line-height:1.2}p{color:#bfc3cf}</style><main><strong>${brand}</strong><h1>Automated access restricted</h1><p>Unauthorized automated collection and reproduction are restricted, subject to applicable law.</p><p>If this is an error, contact the website operator.</p></main></html>`;
  const robots = (base='User-agent: *\nAllow: /\n') => base.trimEnd()+'\n\n'+[...new Set([...names,...(policy.robotsOnly?agents.robotsOnly:[])])].map(n=>{if(/[\r\n]/.test(n))throw Error('Invalid agent');return `User-agent: ${n}\nDisallow: /`;}).join('\n\n')+'\n';
  const blockedHeaders = {...headers,'X-Robots-Tag':'noindex, nofollow, noai, noimageai','Cache-Control':'private, no-store','Content-Type':'text/html; charset=utf-8'};
  return {classify,headers,robots,blockedHtml, response(request){if(classify(request.headers.get('user-agent')||'',new URL(request.url).pathname)==='block')return new Response(request.method==='HEAD'?null:blockedHtml,{status:403,headers:blockedHeaders});return null;}, middleware(req,res,next){if(classify(req.headers['user-agent']||'',(req.url||'/').split('?')[0])==='block'){res.writeHead(403,blockedHeaders);res.end(req.method==='HEAD'?undefined:blockedHtml);return;}for(const [k,v] of Object.entries(headers))res.setHeader(k,v);next();}};
}
export function browserScript(options={}) { return `(${installProtection.toString()})(${JSON.stringify(options).replace(/</g,'\\u003c')});\n`; }
