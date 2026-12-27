const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {parseCsv,safeUrl,matches,pricingClass,badgeClass,routeClass,selectRows,exportCsv}=require("../directory.js");
const rows=parseCsv(fs.readFileSync(path.join(__dirname,"../directories.csv"),"utf8"));
test("catalog schema, unique ids and official evidence",()=>{
  assert.ok(rows.length>0);
  assert.equal(new Set(rows.map(r=>r.channel_id)).size,rows.length);
  assert.ok(rows.filter(r=>r.review_status==="official-checked").every(r=>r.official_source&&r.checked_on));
  assert.ok(rows.every(r=>["official-checked","source-lead"].includes(r.review_status)));
});
test("full CSV handles quoting and embedded newlines",()=>{
  const r=parseCsv('domain,platform,review_status,submission_url\r\na.test,"Quoted, ""name""",source-lead,https://a.test\r\n');
  assert.equal(r[0].platform,'Quoted, "name"');
  assert.throws(()=>parseCsv('domain,platform,review_status,submission_url\na.test,"unfinished'));
});
test("uncertainty and reported free conditions are separated",()=>{
  assert.equal(pricingClass({free_route:"Pricing and eligibility unconfirmed"}),"unknown");
  assert.equal(pricingClass({free_route:"Free tier reported; paid options may exist"}),"free-reported");
  assert.equal(badgeClass({badge_condition:"Not independently checked"}),"unknown");
  assert.equal(badgeClass({badge_condition:"Source reports no required badge; verify live"}),"no-required");
  assert.equal(routeClass({submission_method:"Reference page; find the current route"}),"unknown");
  assert.equal(routeClass({submission_method:"Open form reported"}),"open-form");
});
test("compound filters, sorting and no mutation",()=>{
  const original=rows[0].domain;
  const f={evidence:"official-checked",q:"listedstartups"};
  assert.equal(selectRows(rows,f).length,1);
  assert.equal(selectRows(rows,f)[0].domain,"listedstartups.com");
  assert.equal(rows[0].domain,original);
  assert.ok(selectRows(rows,{pricing:"free-reported",route:"open-form"}).every(r=>pricingClass(r)==="free-reported"&&routeClass(r)==="open-form"));
  assert.equal(selectRows(rows,{source:"Official platform page"}).length,rows.filter(r=>r.data_source==="Official platform page").length);
  assert.equal(selectRows(rows,{q:"______not_a_real_name______"}).length,0);
});
test("export preserves columns, provenance and safely represents formula text",()=>{
  const one=[{domain:"a.test",platform:'=HYPERLINK("x")',review_status:"source-lead",submission_url:"https://a.test",data_source:"data"}];
  const out=exportCsv(one,Object.keys(one[0]));
  const parsed=parseCsv(out);
  assert.equal(parsed[0].platform,"'"+one[0].platform);
  assert.equal(parsed[0].data_source,"data");
  assert.equal(safeUrl("javascript:alert(1)"),"");
  assert.equal(safeUrl("https://user:pass@a.test"),"");
  assert.equal(safeUrl("https://a.test"),"https://a.test/");
});
