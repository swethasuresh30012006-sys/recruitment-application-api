// Automated validation cases against documented API constraints.
// Run the server in another terminal, then run: npm test
const assert = require("assert");
const http = require("http");
const BASE = "http://localhost:5000";
function request(method, route, data) {
  return new Promise((resolve, reject) => {
    const body = data ? JSON.stringify(data) : "";
    const req = http.request(BASE + route, { method, headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } }, res => {
      let text = ""; res.on("data", c => text += c); res.on("end", () => resolve({ status: res.statusCode, body: text ? JSON.parse(text) : {} }));
    });
    req.on("error", reject); req.write(body); req.end();
  });
}
(async () => {
  const cases = [];
  let r = await request("GET", "/api/applications");
  cases.push(["Normal list", 200, r.status, r.body.count === 24 ? "PASS: 24 baseline records returned" : "FAIL"]);
  r = await request("POST", "/api/applications", { application_id:"APP-TEST-01", role:"Java Developer", status:"Submitted", submitted_date:"2026-12-29", reviewer_role:"HR" });
  cases.push(["Valid create", 201, r.status, r.body.message || ""]);
  r = await request("POST", "/api/applications", { application_id:"APP-TEST-02", role:"Java Developer", status:"Unknown", submitted_date:"2026-12-29", reviewer_role:"HR" });
  cases.push(["Invalid status", 400, r.status, r.body.error || ""]);
  r = await request("POST", "/api/applications", { role:"Java Developer", status:"Submitted", submitted_date:"2026-12-29", reviewer_role:"HR" });
  cases.push(["Missing ID", 400, r.status, r.body.error || ""]);
  r = await request("GET", "/api/applications/DOES-NOT-EXIST/status");
  cases.push(["Unknown application status lookup", 404, r.status, r.body.error || ""]);
  console.log("\\nValidation evidence");
  console.log("Case | Expected | Observed | Result");
  for (const c of cases) console.log(`${c[0]} | ${c[1]} | ${c[2]} | ${c[1] === c[2] ? "PASS" : "FAIL"} - ${c[3]}`);
  if (cases.some(c => c[1] !== c[2])) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
