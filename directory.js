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
function matches(row,query,evidence,category){
  const text=[row.platform,row.domain,row.audience,row.free_route,row.submission_method].join(" ").toLowerCase();
  return (!evidence||row.review_status===evidence)&&(!category||row.audience===category)&&query.toLowerCase().trim().split(/\s+/).every(term=>text.includes(term));
}
if(typeof module!=="undefined") module.exports={parseCsv,safeUrl,matches};
if(typeof document!=="undefined"){
const el=id=>document.getElementById(id);
const fields=["q","evidence","category"].map(el);
const limit=24;let page=1,all=[];
const append=(parent,tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;parent.append(e);return e;};
function link(parent,label,url){const href=safeUrl(url);if(!href)return;const a=append(parent,"a",label);a.href=href;}
function render(){
 const filtered=all.filter(r=>matches(r,...fields.map(x=>x.value)));
 const pages=Math.max(1,Math.ceil(filtered.length/limit));page=Math.min(Math.max(1,page),pages);
 const tbody=el("rows");tbody.replaceChildren();
 const start=(page-1)*limit;const batch=filtered.slice(start,start+limit);
 const checked=all.filter(r=>r.review_status==="official-checked").length;
 el("status").textContent=(filtered.length?"Showing "+(start+1)+"–"+(start+batch.length)+" of "+filtered.length:"No matching platforms")+" · "+all.length+" total · "+checked+" official-source checks";
 if(!batch.length){const tr=append(tbody,"tr");const cell=append(tr,"td","Try another search or reset the filters.","empty");cell.colSpan=4;}
 for(const r of batch){const tr=append(tbody,"tr");const p=append(tr,"td");append(p,"strong",r.platform);append(p,"span",r.domain,"sub");
 append(tr,"td",r.audience||"General");const cond=append(tr,"td",r.free_route);append(cond,"span",r.badge_condition,"sub");
 const evidence=append(tr,"td"), yes=r.review_status==="official-checked";append(evidence,"span",yes?"Official-source check":"Source lead",yes?"tag":"tag lead");
 append(evidence,"span",(yes?"Official page read":"Source link check")+(r.checked_on?" · "+r.checked_on:""),"sub");
 if(!yes)append(evidence,"span",[r.submission_method,r.data_source].filter(Boolean).join(" · "),"sub");
 const links=append(evidence,"div","","actions");link(links,yes?"Submission route":"Source link",r.submission_url);if(r.official_source!==r.submission_url)link(links,yes?"Official rules":"Platform site",r.official_source);
 }
 el("pager").hidden=pages<=1;el("prev").disabled=page===1;el("next").disabled=page===pages;el("page").textContent=page+" / "+pages;
}
fields.forEach(x=>x.addEventListener(x.id==="q"?"input":"change",()=>{page=1;render();}));
el("reset").addEventListener("click",()=>{fields.forEach(x=>x.value="");page=1;render();fields[0].focus();});
function turn(step){page+=step;render();el("status").setAttribute("tabindex","-1");el("status").focus();el("status").scrollIntoView({block:"center"});}
el("prev").addEventListener("click",()=>turn(-1));el("next").addEventListener("click",()=>turn(1));
fetch("./directories.csv").then(r=>{if(!r.ok)throw Error("CSV unavailable");return r.text();}).then(txt=>{
 all=parseCsv(txt);for(const c of [...new Set(all.map(r=>r.audience).filter(Boolean))].sort()){const opt=append(el("category"),"option",c);opt.value=c;}render();
}).catch(()=>{el("status").textContent="The directory could not load. Use the CSV download above or reload this page.";el("status").classList.add("error");el("pager").hidden=true;});
}
