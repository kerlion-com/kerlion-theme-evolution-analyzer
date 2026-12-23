import { compareAnalyses } from "../assets/js/comparison-engine.js";
function record(key,category,fingerprint,path,snippet="<div></div>"){return{key,label:key,category,fingerprint,path,snippet,source:category};}
function assert(value,message){if(!value)throw new Error("Assertion failed: "+message);}
const results=[];
function test(name,fn){try{fn();results.push({name,passed:true});}catch(error){results.push({name,passed:false,error:error.message});}}
test("HTML attribute values are identified",()=>{const a=record("div#hero","HTML markup",JSON.stringify({tag:"div",attributes:[["class","old"]],id:"hero",directText:"",childTags:[]}),"/html/body/div#hero"),b=record("div#hero","HTML markup",JSON.stringify({tag:"div",attributes:[["class","new"]],id:"hero",directText:"",childTags:[]}),"/html/body/div#hero"),r=compareAnalyses([a],[b]);assert(r.changes[0].details.kind==="html-properties","HTML details missing");assert(r.changes[0].details.attributes[0].oldValue==="old","old class not found");assert(r.changes[0].details.attributes[0].newValue==="new","new class not found");});
test("CSS declarations are identified per property",()=>{const a=record(".title::style","CSS rules",JSON.stringify({selector:".title",values:{"font-size":"18px"}}),"/html/head/style"),b=record(".title::style","CSS rules",JSON.stringify({selector:".title",values:{"font-size":"22px"}}),"/html/head/style"),r=compareAnalyses([a],[b]);assert(r.changes[0].details.kind==="css-properties","CSS property detail missing");assert(r.changes[0].details.properties[0].newValue==="22px","new CSS value incorrect");});
test("unchanged content at a new path is moved",()=>{const a=record("div#p","HTML markup",'{"same":true}',"/html/body/div#p"),b=record("div#p","HTML markup",'{"same":true}',"/html/body/main/div#p"),r=compareAnalyses([a],[b]);assert(r.changes.length===1&&r.changes[0].type==="moved","move not detected");});
test("most-common metric keeps ties",()=>{const a=[record("a","Widgets","1","/a"),record("b","Widgets","2","/b")],b=[record("c","Widgets","3","/c"),record("d","Widgets","4","/d")],r=compareAnalyses(a,b);assert(r.mostCommon.length===2,"tie not preserved");});
test("nested descendant changes group together with a changed ancestor",()=>{
  const a=[
    record("div#root","HTML markup",'{"tag":"div","attributes":[["class","old"]],"id":"root","directText":"","childTags":["p"]}',"/html/body/div#root"),
    record("p#one","HTML markup",'{"tag":"p","attributes":[["class","old"]],"id":"one","directText":"old","childTags":[]}',"/html/body/div#root/p#one")
  ];
  const b=[
    record("div#root","HTML markup",'{"tag":"div","attributes":[["class","new"]],"id":"root","directText":"","childTags":["p"]}',"/html/body/div#root"),
    record("p#one","HTML markup",'{"tag":"p","attributes":[["class","new"]],"id":"one","directText":"new","childTags":[]}',"/html/body/div#root/p#one")
  ];
  const result=compareAnalyses(a,b);
  assert(result.changes.length===1&&result.changes[0].details.kind==="group","nested changes not grouped");
});
test("sibling element changes stay separate",()=>{const a=[record("p#one","HTML markup",'{"tag":"p","attributes":[["class","old"]],"id":"one"}',"/html/body/div/p#one"),record("p#two","HTML markup",'{"tag":"p","attributes":[["class","old"]],"id":"two"}',"/html/body/div/p#two")],b=[record("p#one","HTML markup",'{"tag":"p","attributes":[["class","new"]],"id":"one"}',"/html/body/div/p#one"),record("p#two","HTML markup",'{"tag":"p","attributes":[["class","new"]],"id":"two"}',"/html/body/div/p#two")],r=compareAnalyses(a,b);assert(r.changes.length===2,"siblings should not be grouped");assert(!r.changes.some(x=>x.details?.kind==="group"),"sibling group created");});

test("class changes on unkeyed HTML elements remain modifications",()=>{
  const a=record("div[0]","HTML markup",'{"tag":"div","attributes":[["class","old-style"]],"id":null,"directText":"","childTags":[]}',"/html/body/div[0]");
  const b=record("div[0]","HTML markup",'{"tag":"div","attributes":[["class","new-style"]],"id":null,"directText":"","childTags":[]}',"/html/body/div[0]");
  const result=compareAnalyses([a],[b]);
  assert(result.changes.length===1,"expected one HTML modification");
  assert(result.changes[0].type==="modified","class update was treated as add/delete");
  assert(result.changes[0].details.attributes[0].name==="class","class property diff missing");
});

const failed=results.filter(x=>!x.passed);
if(typeof process!=="undefined"&&process.stdout)process.stdout.write(JSON.stringify({passed:results.length-failed.length,failed:failed.length,results},null,2)+"\n");
if(failed.length)throw new Error(failed.length+" tests failed.");
