import { compareAnalyses } from "../assets/js/comparison-engine.js";

function record(key, category, fingerprint, path, snippet = "<div></div>") {
  return { key, label: key, category, fingerprint, path, snippet, source: category };
}
function assert(condition, message) {
  if (!condition) throw new Error("Assertion failed: " + message);
}
function test(name, fn) {
  try { fn(); return { name, passed: true }; }
  catch (error) { return { name, passed: false, error: error.message }; }
}

const results = [];
results.push(test("HTML attribute changes are exposed as property details", () => {
  const before = record("div#hero", "HTML markup", JSON.stringify({tag:"div",attributes:[["class","hero-old"]],id:"hero",directText:"",childTags:[]}), "/html/body/div#hero");
  const after = record("div#hero", "HTML markup", JSON.stringify({tag:"div",attributes:[["class","hero-new"]],id:"hero",directText:"",childTags:[]}), "/html/body/div#hero");
  const result = compareAnalyses([before],[after]);
  assert(result.total===1,"expected one changed record");
  assert(result.changes[0].details.kind==="html-properties","expected HTML detail type");
  assert(result.changes[0].details.attributes[0].name==="class","expected class attribute diff");
  assert(result.changes[0].details.attributes[0].oldValue==="hero-old","expected original value");
  assert(result.changes[0].details.attributes[0].newValue==="hero-new","expected updated value");
}));
results.push(test("CSS declaration changes are exposed per property", () => {
  const before = record(".title::style", "CSS rules", JSON.stringify({selector:".title",values:{"font-size":"18px"}}), "/html/head/style");
  const after = record(".title::style", "CSS rules", JSON.stringify({selector:".title",values:{"font-size":"22px"}}), "/html/head/style");
  const result = compareAnalyses([before],[after]);
  assert(result.total===1,"expected one CSS change");
  assert(result.changes[0].details.kind==="css-properties","expected CSS detail type");
  assert(result.changes[0].details.properties[0].name==="font-size","expected font-size property");
  assert(result.changes[0].details.properties[0].oldValue==="18px","expected old size");
  assert(result.changes[0].details.properties[0].newValue==="22px","expected new size");
}));
results.push(test("Unchanged records with a different path are classified as moved", () => {
  const before=record("div#panel","HTML markup",'{"same":true}',"/html/body/div#panel");
  const after=record("div#panel","HTML markup",'{"same":true}',"/html/body/main/div#panel");
  const result=compareAnalyses([before],[after]);
  assert(result.total===1,"expected one move");
  assert(result.changes[0].type==="moved","expected moved type");
}));
results.push(test("Most common change indicator reports ties", () => {
  const old=[record("a","Widgets",'1',"/a"),record("b","Widgets",'2',"/b")];
  const newer=[record("c","Widgets",'3',"/c"),record("d","Widgets",'4',"/d")];
  const result=compareAnalyses(old,newer);
  assert(result.mostCommon.length===2,"expected tied types");
  assert(result.mostCommon.every(x=>x.type==="added"||x.type==="deleted"),"expected added/deleted tie");
}));
results.push(test("HTML changes from separate nested nodes can be grouped", () => {
  const before=[
    record("div#root","HTML markup",'{"tag":"div","attributes":[],"id":"root","directText":"","childTags":["p"]}',"/html/body/div#root"),
    record("p#one","HTML markup",'{"tag":"p","attributes":[["class","old"]],"id":"one","directText":"old","childTags":[]}',"/html/body/div#root/p#one"),
    record("p#two","HTML markup",'{"tag":"p","attributes":[["class","old"]],"id":"two","directText":"old","childTags":[]}',"/html/body/div#root/p#two")
  ];
  const after=[
    record("div#root","HTML markup",'{"tag":"div","attributes":[],"id":"root","directText":"","childTags":["p"]}',"/html/body/div#root"),
    record("p#one","HTML markup",'{"tag":"p","attributes":[["class","new"]],"id":"one","directText":"new","childTags":[]}',"/html/body/div#root/p#one"),
    record("p#two","HTML markup",'{"tag":"p","attributes":[["class","new"]],"id":"two","directText":"new","childTags":[]}',"/html/body/div#root/p#two")
  ];
  const result=compareAnalyses(before,after);
  assert(result.changes.some(x=>x.details?.kind==="group"),"expected grouped HTML changes");
}));

results.push(test("Unrelated sibling HTML changes are not grouped", () => {
  const oldRecords = [
    record("p#one","HTML markup",'{"tag":"p","attributes":[["class","a"]],"id":"one"}',"/html/body/div/p#one"),
    record("p#two","HTML markup",'{"tag":"p","attributes":[["class","a"]],"id":"two"}',"/html/body/div/p#two")
  ];
  const newRecords = [
    record("p#one","HTML markup",'{"tag":"p","attributes":[["class","b"]],"id":"one"}',"/html/body/div/p#one"),
    record("p#two","HTML markup",'{"tag":"p","attributes":[["class","b"]],"id":"two"}',"/html/body/div/p#two")
  ];
  const result = compareAnalyses(oldRecords,newRecords);
  assert(!result.changes.some(x=>x.details?.kind==="group"),"sibling changes should remain separate");
}));

const failed=results.filter(x=>!x.passed);
if (typeof process!=="undefined" && process.stdout) {
  process.stdout.write(JSON.stringify({passed:results.length-failed.length,failed:failed.length,results},null,2)+"\n");
}
if (failed.length) throw new Error(failed.length+" comparison tests failed.");
