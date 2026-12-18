"use strict";
function http(value,base){try{const u=new URL(value,base);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u:null;}catch{return null;}}
function site(value){const s=value.trim();return http(/^[a-z][a-z0-9+.-]*:\/\//i.test(s)?s:"https://"+s);}
function domain(u){return u.hostname.toLowerCase().replace(/^www\./,"");}
function pathname(u){return u.pathname.replace(/\/+$/,"")||"/";}
function inspect(source,target,data){
  const from=http(source.trim()), goal=site(target);
  if(!from||!goal)throw Error("Enter a valid source URL and a valid destination site or URL.");
  const base=http(data.base||from.href,from)||from;
  const exact=pathname(goal)!=="/";
  const result=[];
  for(const a of data.anchors){
    const href=a.href.trim();if(!href||href.startsWith("#")||href.startsWith("?"))continue;
    const to=http(href,base);
    if(!to||domain(to)!==domain(goal)||(exact&&pathname(to)!==pathname(goal)))continue;
    const rel=[...new Set((a.rel||"").toLowerCase().split(/\s+/).filter(Boolean))];
    const qualified=rel.filter(t=>["nofollow","sponsored","ugc"].includes(t));
    result.push({to:to.href,text:a.text.trim().replace(/\s+/g," ").slice(0,200)||"(no anchor text)",qualified});
  }
  const canonical=data.canonical ? http(data.canonical,base)?.href||"" : "";
  const directives=data.directives.filter(x=>x.content.toLowerCase().split(/[\s,]+/).some(v=>v==="noindex"||v==="none"));
  return {matching:result,exact,source:from.href,target:goal.href,canonical,noindex:directives.map(x=>x.name)};
}
if(typeof module!=="undefined")module.exports={inspect};
if(typeof document!=="undefined"){
const e=id=>document.getElementById(id);
let summary="";
function clear(){
  e("notice").textContent="No check yet.";e("notice").classList.remove("error");
  e("matches").replaceChildren();e("hints").replaceChildren();e("hints").hidden=true;e("copy").hidden=true;e("copy-status").textContent="";summary="";
}
function append(parent,tag,text){const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;}
function run(){
 clear();
 try{
  const raw=e("html").value;
  if(!raw.trim())throw Error("Paste the public page's HTML first.");
  if(raw.length>2000000)throw Error("The pasted source is too large. Use a smaller public page source (up to 2 million characters).");
  // Templates are inert. The nodes are never attached to the visible document.
  const t=document.createElement("template");t.innerHTML=raw;
  const root=t.content;
  const anchors=Array.from(root.querySelectorAll("a[href]"),a=>({href:a.getAttribute("href"),rel:a.getAttribute("rel"),text:a.textContent||a.querySelector("img[alt]")?.getAttribute("alt")||""}));
  const directives=Array.from(root.querySelectorAll("meta[name][content]"),m=>({name:m.getAttribute("name").trim().toLowerCase(),content:m.getAttribute("content")})).filter(m=>["robots","googlebot","bingbot"].includes(m.name));
  const data={anchors,directives,base:root.querySelector("base[href]")?.getAttribute("href"),canonical:[...root.querySelectorAll("link[rel][href]")].find(n=>n.getAttribute("rel").toLowerCase().split(/\s+/).includes("canonical"))?.getAttribute("href")};
  const x=inspect(e("source").value,e("target").value,data);
  const hits=x.matching;
  const headline=hits.length?"Found "+hits.length+(hits.length===1?" matching link":" matching links")+" in pasted HTML.":"No matching anchor link in the pasted HTML.";
  e("notice").textContent=headline;
  const notes=[x.exact?"Match mode: destination host and path (query and fragment ignored).":"Match mode: destination host (www treated as equivalent; other subdomains are distinct).",
   x.noindex.length?"HTML noindex detected: "+[...new Set(x.noindex)].join(", "):"No supported HTML noindex directive detected.",
   x.canonical?"Declared canonical: "+x.canonical:"No HTML canonical detected."];
  e("hints").hidden=false;for(const n of notes)append(e("hints"),"li",n);
  const display=hits.slice(0,100);for(const h of display){const li=append(e("matches"),"li","");append(li,"strong",h.text);append(li,"small",h.to);append(li,"small",h.qualified.length?"rel qualifier: "+h.qualified.join(", "):"No nofollow, sponsored, or ugc qualifier declared.");}
  if(hits.length>100)append(e("matches"),"li","Showing the first 100 matches.");
  summary=[headline,"Source supplied: "+x.source,"Target: "+x.target,...notes,...display.map(h=>h.text+" | "+h.to+" | "+(h.qualified.join(", ")||"no rel qualifier detected")),"Evidence from pasted HTML only; live access, redirects and indexing not checked."].join("\n");e("copy").hidden=false;
 }catch(err){e("notice").textContent=err.message;e("notice").classList.add("error");}
}
e("inspect").addEventListener("submit",ev=>{ev.preventDefault();run();});
e("inspect").addEventListener("reset",clear);
e("demo").addEventListener("click",()=>{e("source").value="https://directory.example/listings/planner";e("target").value="https://chinesefortunetools.com/feng-shui/room-planner/";e("html").value='<meta name="robots" content="noindex">\n<a href="https://chinesefortunetools.com/feng-shui/room-planner/?ref=example" rel="ugc nofollow">Bedroom planner</a>\n<a href="https://other.example/">A different website</a>';run();});
e("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(summary);e("copy-status").textContent=" Copied.";}catch{e("copy-status").textContent=" Clipboard unavailable. You can select and copy the results above.";}});
}
