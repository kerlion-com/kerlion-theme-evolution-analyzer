const ORDER=["added","deleted","modified","moved"];
const HINTS={"Widgets":"Widget structure or configuration may affect a Blogger layout or widget behavior. Review its settings and placement.","Sections":"Section structure can affect where widgets are displayed and how the layout is arranged.","Includables":"An includable change can alter reusable template output, depending on where and how it is called.","Include calls":"A changed include reference may affect which reusable template fragment is rendered.","HTML markup":"Markup changes may affect page structure, styling hooks, accessibility, or scripts that target these elements.","CSS":"Style changes may affect visual presentation, responsive behavior, or selector matching.","CSS rules":"A CSS declaration changed for this selector. Review the affected property and its cascade context.","JavaScript":"Script changes may affect interactive behavior. Review dependencies and test the theme in Blogger.","Blogger data":"Blogger data or template settings changed. Verify that referenced data is available in the intended context."};
function hint(category,type){const base=HINTS[category]||"Review this change in the context of the theme.";return type==="deleted"?base+" Confirm that no remaining component depends on it.":type==="added"?base+" Check whether it is connected to the intended template flow.":type==="moved"?base+" Confirm that its new context preserves expected behavior.":base;}
function propertyDiff(oldRecord,newRecord){
 const before=JSON.parse(oldRecord.fingerprint||"{}"),after=JSON.parse(newRecord.fingerprint||"{}");
 const oldAttrs=Object.fromEntries(before.attributes||[]),newAttrs=Object.fromEntries(after.attributes||[]);
 const keys=new Set([...Object.keys(oldAttrs),...Object.keys(newAttrs)]),attributes=[];
 for(const key of keys){if(oldAttrs[key]!==newAttrs[key])attributes.push({name:key,oldValue:oldAttrs[key]??null,newValue:newAttrs[key]??null});}
 const tagChanged=before.tag!==after.tag;
 const oldChildren=before.childTags||[],newChildren=after.childTags||[];
 return{attributes,tagChanged:tagChanged?{oldValue:before.tag,newValue:after.tag}:null,textChanged:before.directText!==after.directText?{oldValue:before.directText||"",newValue:after.directText||""}:null,childrenChanged:JSON.stringify(oldChildren)!==JSON.stringify(newChildren)?{oldValue:oldChildren,newValue:newChildren}:null};
}
function cssPropertyDiff(oldRecord,newRecord){
 const oldData=JSON.parse(oldRecord.fingerprint||"{}"),newData=JSON.parse(newRecord.fingerprint||"{}");
 const before=oldData.values||{},after=newData.values||{},keys=new Set([...Object.keys(before),...Object.keys(after)]),properties=[];
 for(const name of keys){if(before[name]!==after[name])properties.push({name,oldValue:before[name]??null,newValue:after[name]??null});}
 return{selector:newData.selector||oldData.selector,properties};
}
function make(type,oldItem,newItem){
 const item=newItem||oldItem,change={id:type+":"+item.category+":"+item.key+":"+(oldItem?.path||"")+":"+(newItem?.path||""),type,category:item.category,title:item.label,key:item.key,oldPath:oldItem?.path||null,newPath:newItem?.path||null,oldSnippet:oldItem?.snippet||null,newSnippet:newItem?.snippet||null,impact:hint(item.category,type),source:item.source};
 if(type==="modified"&&item.category==="HTML markup")change.details={kind:"html-properties",...propertyDiff(oldItem,newItem)};
 if(type==="modified"&&item.category==="CSS rules")change.details={kind:"css-properties",...cssPropertyDiff(oldItem,newItem)};
 return change;
}
function pairMoves(deleted,added){const d=[...deleted],a=[...added],moves=[];for(let i=0;i<d.length;i++){if(!d[i])continue;const j=a.findIndex(x=>x&&x.category===d[i].category&&x.fingerprint===d[i].fingerprint);if(j>=0){moves.push(make("moved",d[i],a[j]));d[i]=null;a[j]=null;}}return{deleted:d.filter(Boolean),added:a.filter(Boolean),moves};}
function groupNestedHtmlChanges(changes){
 const html=changes.filter(c=>c.category==="HTML markup"&&c.type==="modified"),rest=changes.filter(c=>!(c.category==="HTML markup"&&c.type==="modified"));
 const groups=new Map();
 for(const change of html){const key=change.newPath||change.oldPath||change.key;const root=key.split("/").slice(0,-1).join("/")||key;const group=groups.get(root)||{key:root,items:[]};group.items.push(change);groups.set(root,group);}
 for(const group of groups.values()){
   if(group.items.length<2){rest.push(...group.items);continue;}
   const primary=group.items[0];rest.push({...primary,id:"group:html:"+group.key,title:"HTML subtree · "+group.items.length+" modified elements",category:"HTML markup",type:"modified",details:{kind:"group",items:group.items.map(x=>({title:x.title,path:x.newPath||x.oldPath,oldSnippet:x.oldSnippet,newSnippet:x.newSnippet,details:x.details}))},oldSnippet:group.items.map(x=>x.oldSnippet||"").join("\n\n"),newSnippet:group.items.map(x=>x.newSnippet||"").join("\n\n"),impact:"Several nested HTML elements changed in this area. Expand the grouped details to inspect each element."});
 }
 return rest;
}
export function compareAnalyses(oldRecords,newRecords){
 const oldMap=new Map(),newMap=new Map();
 for(const[records,map]of[[oldRecords,oldMap],[newRecords,newMap]])for(const r of records){const k=r.category+"::"+r.key;map.set(k,[...(map.get(k)||[]),r]);}
 const added=[],deleted=[],modified=[];
 for(const[k,olds]of oldMap){const news=newMap.get(k);if(!news){deleted.push(...olds);continue;}const count=Math.min(olds.length,news.length);for(let i=0;i<count;i++){if(olds[i].fingerprint!==news[i].fingerprint)modified.push(make("modified",olds[i],news[i]));if(olds[i].fingerprint===news[i].fingerprint&&olds[i].path!==news[i].path)modified.push(make("moved",olds[i],news[i]));}if(olds.length>count)deleted.push(...olds.slice(count));if(news.length>count)added.push(...news.slice(count));}
 for(const[k,news]of newMap)if(!oldMap.has(k))added.push(...news);
 const paired=pairMoves(deleted,added);
 let changes=[...modified,...paired.moves,...paired.added.map(x=>make("added",null,x)),...paired.deleted.map(x=>make("deleted",x,null))];
 changes=groupNestedHtmlChanges(changes);
 changes.sort((a,b)=>ORDER.indexOf(a.type)-ORDER.indexOf(b.type)||a.category.localeCompare(b.category)||a.title.localeCompare(b.title));
 const counts=Object.fromEntries(ORDER.map(t=>[t,changes.filter(c=>c.type===t).length])),categories=[...new Set(changes.map(c=>c.category))].sort();
 const mostCommon=ORDER.map(type=>({type,count:counts[type]})).sort((a,b)=>b.count-a.count).filter(x=>x.count>0),topCount=mostCommon[0]?.count||0;
 return{changes,counts,total:changes.length,categories,mostCommon:mostCommon.filter(x=>x.count===topCount)};
}
