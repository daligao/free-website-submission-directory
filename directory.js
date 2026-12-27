"use strict";
function parseCsv(text) {
  const matrix=[]; let line=[], field="", quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
    else if(c===","&&!quoted){line.push(field);field="";}
    else if((c==="\r"||c==="\n")&&!quoted){if(c==="\r"&&text[i+1]==="\n")i++;line.push(field);if(line.some(Boolean))matrix.push(line);line=[];field="";}
    else field+=c;
  }
  if(quoted)throw Error("Unclosed quote");
  if(line.length||field){line.push(field);matrix.push(line);}
  const keys=matrix.shift()?.map(s=>s.replace(/^\uFEFF/,""))||[];
  if(!["platform","domain","review_status","submission_url"].every(k=>keys.includes(k)))throw Error("Invalid header");
  return matrix.map(r=>{if(r.length!==keys.length)throw Error("Invalid row");return Object.fromEntries(keys.map((k,i)=>[k,r[i]]));});
}
function safeUrl(value){try {const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:"";}catch{return "";}}
function pricingClass(row) {
  const v=(row.free_route||"").toLowerCase();
  return /\bfree\b/.test(v)&&!/\b(no free|not free|free route unknown)\b/.test(v)?"free-reported":"unknown";
}
function badgeClass(row) {
  const v=(row.badge_condition||"").toLowerCase();
  return /^(not required|optional|source reports (no required|optional))/.test(v)?"no-required":"unknown";
}
function routeClass(row) {
  const v=(row.submission_method||"").toLowerCase();
  if(/open form reported|public self-submit form/.test(v))return "open-form";
  if(/account reported|sign-in:/.test(v))return "account";
  if(/editorial email reported/.test(v))return "editorial";
  if(/submission route reported|source-reported entry|source-reported submission url/.test(v))return "route-reported";
  return "unknown";
}
function matches(row,{q="",evidence="",category="",pricing="",route="",badge="",source=""}={}) {
  const t=[row.platform,row.domain,row.audience,row.free_route,row.badge_condition,row.submission_method,row.data_source].join(" ").toLowerCase();
  return (!evidence||row.review_status===evidence)&&(!category||row.audience===category)
    &&(!pricing||pricingClass(row)===pricing)&&(!route||routeClass(row)===route)
    &&(!badge||badgeClass(row)===badge)&&(!source||row.data_source===source)
    &&q.toLowerCase().trim().split(/\s+/).every(term=>t.includes(term));
}
function selectRows(rows,filters={}) {
  const filtered=rows.filter(r=>matches(r,filters));
  const name=(a,b)=>a.platform.localeCompare(b.platform,"en",{sensitivity:"base"})||a.domain.localeCompare(b.domain);
  const date=(a,b)=>(b.checked_on||"").localeCompare(a.checked_on||"");
  if(filters.sort==="name")return filtered.sort(name);
  if(filters.sort==="recent")return filtered.sort((a,b)=>date(a,b)||name(a,b));
  return filtered.sort((a,b)=>(b.review_status==="official-checked")-(a.review_status==="official-checked")||date(a,b)||name(a,b));
}
function exportCsv(rows,keys) {
  const cell=v=>{let s=String(v??"");if(/^[\s\uFEFF]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  return [keys.map(cell).join(","),...rows.map(r=>keys.map(k=>cell(r[k])).join(","))].join("\r\n")+"\r\n";
}
if(typeof module!=="undefined") module.exports={parseCsv,safeUrl,matches,pricingClass,badgeClass,routeClass,selectRows,exportCsv};
if(typeof document!=="undefined"){
const el=id=>document.getElementById(id);
const fields=["q","evidence","category","pricing","route","badge","source","sort"].map(el);
const limit=24;let page=1,all=[],filtered=[],keys=[],ready=false;
const append=(parent,tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;parent.append(e);return e;};
function link(parent,label,url){const href=safeUrl(url);if(!href)return;const a=append(parent,"a",label);a.href=href;}
function current(){return Object.fromEntries(fields.map(x=>[x.id,x.value]));}
function urlForFilters(){const u=new URL(location.href);u.search="";for(const [k,v] of Object.entries(current()))if(v)u.searchParams.set(k,v);u.hash="";return u.href;}
function restoreParams(){const p=new URLSearchParams(location.search);for(const f of fields){const val=p.get(f.id);if(val===null)continue;if(f.tagName==="INPUT"||[...f.options].some(o=>o.value===val))f.value=val;}}
function render(){
 if(!ready)return;
 filtered=selectRows(all,current());
 const pages=Math.max(1,Math.ceil(filtered.length/limit));page=Math.min(Math.max(1,page),pages);
 const tbody=el("rows");tbody.replaceChildren();
 const start=(page-1)*limit;const batch=filtered.slice(start,start+limit);
 el("status").textContent=(filtered.length?"Showing "+(start+1)+"–"+(start+batch.length)+" of "+filtered.length:"No matching platforms")+" · "+all.length+" total";
 el("exportCsv").disabled=el("exportJson").disabled=!filtered.length;
 el("searchLink").href=urlForFilters();el("copySearch").disabled=false;
 try{history.replaceState(null,"",urlForFilters());}catch{}
 if(!batch.length){const tr=append(tbody,"tr");const cell=append(tr,"td","Try another search or reset the filters.","empty");cell.colSpan=4;}
 for(const r of batch){const tr=append(tbody,"tr");const p=append(tr,"td");append(p,"strong",r.platform);append(p,"span",r.domain,"sub");
 append(tr,"td",r.audience||"General");const cond=append(tr,"td",r.free_route);append(cond,"span",r.badge_condition,"sub");
 const evidence=append(tr,"td"), yes=r.review_status==="official-checked";append(evidence,"span",yes?"Official-source check":"Source lead",yes?"tag":"tag lead");
 append(evidence,"span",(yes?"Official page read":"Source-reported date")+(r.checked_on?" · "+r.checked_on:" · not recorded"),"sub");
 append(evidence,"span",[r.submission_method,r.data_source].filter(Boolean).join(" · "),"sub");
 const links=append(evidence,"div","","actions");link(links,yes?"Submission route":"Source link",r.submission_url);if(r.official_source!==r.submission_url)link(links,yes?"Official rules":"Platform site",r.official_source);
 if(!safeUrl(r.submission_url))append(links,"span","No HTTPS link available; check the source.","sub");
 }
 el("pager").hidden=pages<=1;el("prev").disabled=page===1;el("next").disabled=page===pages;el("page").textContent=page+" / "+pages;
}
fields.forEach(x=>x.addEventListener(x.id==="q"?"input":"change",()=>{page=1;render();}));
el("reset").addEventListener("click",()=>{fields.forEach(x=>x.value="");page=1;render();fields[0].focus();});
function turn(step){page+=step;render();el("status").setAttribute("tabindex","-1");el("status").focus();el("status").scrollIntoView({block:"center"});}
el("prev").addEventListener("click",()=>turn(-1));el("next").addEventListener("click",()=>turn(1));
function download(contents,name,type){const u=URL.createObjectURL(new Blob([contents],{type}));const a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);}
el("exportCsv").addEventListener("click",()=>download("\uFEFF"+exportCsv(filtered,keys),"directory-results.csv","text/csv;charset=utf-8"));
el("exportJson").addEventListener("click",()=>download(JSON.stringify(filtered,null,2),"directory-results.json","application/json"));
el("copySearch").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(urlForFilters());el("actionStatus").textContent="Search link copied.";}catch{el("actionStatus").textContent="Copy the address from your browser or use Open current search.";}});
window.addEventListener("popstate",()=>{fields.forEach(f=>f.value="");restoreParams();page=1;render();});
fetch("./directories.csv").then(r=>{if(!r.ok)throw Error("CSV unavailable");return r.text();}).then(txt=>{
 all=parseCsv(txt);keys=Object.keys(all[0]||{});
 for(const [id,key] of [["category","audience"],["source","data_source"]]){
   for(const c of [...new Set(all.map(r=>r[key]).filter(Boolean))].sort()){const opt=append(el(id),"option",c);opt.value=c;}
 }
 el("totalCount").textContent=all.length.toLocaleString("en-US");
 el("checkedCount").textContent=all.filter(r=>r.review_status==="official-checked").length.toLocaleString("en-US");
 el("unknownCount").textContent=all.filter(r=>pricingClass(r)==="unknown").length.toLocaleString("en-US");
 restoreParams();ready=true;render();
}).catch(()=>{el("status").textContent="The directory could not load. Use the CSV download above or reload this page.";el("status").classList.add("error");el("pager").hidden=true;});
}
