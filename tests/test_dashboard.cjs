/* Dashboard regression tests using a minimal simulated DOM and HA connection.
 * No Home Assistant instance or network required. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const {test}=require("node:test");
const source=fs.readFileSync("custom_components/familieopgaver/kitchen-card.js","utf8");
const now=Date.parse("2026-03-29T10:00:00Z");
class FakeDate extends Date {
  constructor(...args){super(...(args.length?args:[now]));}
  static now(){return now;}
}
function setup(){
  const registry=new Map();
  class Element{
    constructor(tag=""){
      this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.attributes={};this._text="";
      this.className="";this.style={setProperty:(name,value)=>this.style[name]=String(value)};
      this.events={};this.hidden=false;this.scrollTop=0;this.clientHeight=100;this.scrollHeight=200;this.isConnected=true;
      this.classList={add:(k)=>this.classList.toggle(k,true),toggle:(k,on)=>{
        const classes=new Set(this.className.split(/\s+/).filter(Boolean));if(on??!classes.has(k))classes.add(k);else classes.delete(k);this.className=[...classes].join(" ");
      }};
    }
    get childNodes(){return this.children;}
    get firstChild(){return this.children[0]||null;}
    get lastChild(){return this.children.at(-1)||null;}
    get textContent(){return this._text+this.children.map(x=>x.textContent).join("");}
    set textContent(value){this.replaceChildren();this._text=String(value??"");}
    setAttribute(k,v){this.attributes[k]=String(v);}
    getAttribute(k){return this.attributes[k]??null;}
    append(...nodes){for(const node of nodes)this.insertBefore(node,null);}
    prepend(node){this.insertBefore(node,this.firstChild);}
    insertBefore(node,before){
      if(node===before)return;
      node.remove();node.parentNode=this;
      const index=before?this.children.indexOf(before):-1;
      this.children.splice(index<0?this.children.length:index,0,node);
    }
    remove(){if(this.parentNode){this.parentNode.children.splice(this.parentNode.children.indexOf(this),1);this.parentNode=null;}}
    replaceChildren(...nodes){for(const child of [...this.children])child.remove();this._text="";this.append(...nodes);}
    attachShadow(){return this.shadowRoot=new Element("shadow");}
    addEventListener(type,fn){(this.events[type]??=[]).push(fn);}
    removeEventListener(){}
    dispatchEvent(event){for(const fn of this.events[event.type]||[])fn(event);}
    click(){this.dispatchEvent({type:"click"});}
    matches(selector){
      const [tag,cls]=selector.split(".");
      return (!tag||this.tagName===tag.toUpperCase())&&(!cls||this.className.split(" ").includes(cls));
    }
    querySelectorAll(selector){
      return this.children.flatMap(x=>[...(x.matches(selector)?[x]:[]),...x.querySelectorAll(selector)]);
    }
    querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
  }
  const context=vm.createContext({
    HTMLElement:Element,Date:FakeDate,Intl,URLSearchParams,console,
    customElements:{get:name=>registry.get(name),define:(name,cls)=>registry.set(name,cls)},
    document:{createElement:tag=>registry.has(tag)?Object.assign(new (registry.get(tag))(),{tagName:tag.toUpperCase()}):new Element(tag)},
    window:{},CustomEvent:class{constructor(type,options){this.type=type;Object.assign(this,options);}},
    ResizeObserver:class{observe(){}disconnect(){}},
    setInterval:()=>1,clearInterval(){},setTimeout:()=>1,requestAnimationFrame:()=>1,
    crypto:{randomUUID:()=>"test-id"}
  });
  vm.runInContext(source+`\nthis.helpers={foTimestamp,foDateKey,foNormalizeCalendarEvent,foSelectCalendarEvents,foGetCalendar,foChildConfigs,foFontScale,foCalendarLabel};`,context);
  return {context,helpers:context.helpers,create:tag=>context.document.createElement(tag),registry};
}
const clone=x=>JSON.parse(JSON.stringify(x));
const state=(summary,start,end,all_day=false)=>({state:"off",attributes:{friendly_name:summary,message:summary,start_time:start,end_time:end,all_day}});
const event=(summary,start,end)=>({summary,start:{dateTime:start},end:{dateTime:end}});
const sample={
  language:"en",
  children:[{id:1,name:"Alex",coins:20,avatar_image:"data:image/webp;base64,abc",
    tasks:[{id:10,title:"Make bed",status:"open",period:"any",coins:5,visible_now:true,icon_image:"data:image/webp;base64,def"},
      {id:11,title:"Later",status:"open",period:"evening",visible_now:false,coins:3}]},
    {id:2,name:"Sam",coins:8,tasks:[]}],
  rewards:[{id:1,title:"Reward 1",cost:2,active:true,eligible_child_ids:[1]},{id:2,title:"Reward 2",cost:3,active:true,eligible_child_ids:[1]}],
  redemptions:{items:[]}
};
function hassFor(data=sample){
  const calls=[];
  const hass={language:"en",config:{time_zone:"Europe/Copenhagen"},
    states:{"calendar.school":state("School","2026-03-29 12:30:00","2026-03-29 13:30:00"),
      "calendar.sport":state("Football","2026-03-29 15:00:00","2026-03-29 16:00:00"),
      "calendar.far":state("Holiday","2028-07-01 09:00:00","2028-07-01 10:00:00")},
    connection:{sendMessagePromise:async msg=>{calls.push(msg);return clone(data);}},
    callApi:async(method,path)=>{
      calls.push({method,path});
      return path.includes("school")?[event("School","2026-03-29T12:30:00+02:00","2026-03-29T13:30:00+02:00"),
        {summary:"All day",start:{date:"2026-03-29"},end:{date:"2026-03-30"}}]:
        [event("Football","2026-03-29T15:00:00+02:00","2026-03-29T16:00:00+02:00")];
    }};
  return {hass,calls};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test("today includes all-day and overlapping events on a 23-hour DST day",()=>{
  const {helpers:h}=setup(),tz="Europe/Copenhagen";
  assert.equal(h.foDateKey(now,tz),"2026-03-29");
  assert.equal(h.foTimestamp("2026-03-30",tz)-h.foTimestamp("2026-03-29",tz),23*3600000);
  assert.equal(h.foTimestamp("2026-10-26",tz)-h.foTimestamp("2026-10-25",tz),25*3600000);
  const items=[
    event("Late","2026-03-29T18:00:00+02:00","2026-03-29T19:00:00+02:00"),
    {summary:"All day",start:{date:"2026-03-29"},end:{date:"2026-03-30"}},
    event("Tomorrow","2026-03-30T00:00:00+02:00","2026-03-30T01:00:00+02:00"),
    event("Overnight","2026-03-28T22:00:00+01:00","2026-03-29T01:00:00+01:00")
  ].map(e=>h.foNormalizeCalendarEvent(e,tz));
  assert.deepEqual(clone(h.foSelectCalendarEvents(items,"today",now,tz).map(x=>x.title)),["Overnight","All day","Late"]);
  assert.deepEqual(clone(h.foSelectCalendarEvents(items,"next",now,tz).map(x=>x.title)),["Late"]);
});
test("next event uses HA's distant next event and searches past an active event",async()=>{
  const {helpers:h}=setup(),{hass,calls}=hassFor(),tz=hass.config.time_zone;
  assert.equal((await h.foGetCalendar(hass,"calendar.far","next",tz,now))[0].title,"Holiday");
  assert.equal(calls.length,0,"no artificially limited date range for HA's next event");
  hass.states["calendar.school"]={...state("Current","2026-03-29 10:30:00","2026-03-29 13:00:00"),state:"on"};
  assert.equal((await h.foGetCalendar(hass,"calendar.school","next",tz,now))[0].title,"School");
  assert.equal(calls.length,1);
});
test("family accepts legacy child names and independent settings, shares calendar reads",async()=>{
  const {create}=setup(),{hass,calls}=hassFor();
  const family=create("familieopgaver-family-card");
  family.setConfig({children:["Alex",{child_id:2,calendar_entities:["calendar.school"],calendar_mode:"today",show_rewards:false}]});
  family.hass=hass;await flush();
  assert.equal(family._children.length,2);
  assert.equal(family._children[0]._view.name.textContent,"Alex");
  const second=family._children[1];assert.equal(second._view.name.textContent,"Sam");
  assert.equal(second._view.rewards.style.display,"none");
  assert.equal(second._view.calendarList.children.length,2);
  const id=second._view.calendarList.firstChild;
  await family._refresh();
  assert.strictEqual(second._view.calendarList.firstChild,id);
  assert.equal(calls.filter(x=>x.method==="GET").length,1);
  // A second card with the same calendar and mode shares the request.
  const other=create("familieopgaver-child-card");other.setConfig({child_id:1,calendar_entities:["calendar.school"]});other.hass=hass;await flush();
  assert.equal(calls.filter(x=>x.method==="GET").length,1);
  assert.equal(family._children[0]._view.calendar.hidden,true);
});
test("calendar updates do not replace avatar, tasks or rewards; preserve scrolling and selected reward",async()=>{
  const {create}=setup(),{hass,calls}=hassFor();
  const card=create("familieopgaver-child-card");
  card.setConfig({child_id:1,calendar_entities:["calendar.school","calendar.sport"],calendar_mode:"next",font_scale:1.2});
  card.hass=hass;await flush();
  const v=card._view;
  assert.equal(v.calendarList.firstChild.firstChild.textContent,"School");
  assert.equal(v.calendarList.children.length,1);
  assert.equal(v.taskRows.get("11")._parts.button.style.display,"none");
  assert.equal(card.style["--fo-text-scale"],"1.2");
  const avatar=v.identity.querySelector("img.avatar"),task=v.taskRows.get("10"),icon=task.querySelector("img.entry-art"),reward=v.rewardRows.get("2"),calendar=v.calendarList.firstChild;
  v.list.scrollTop=60;card._selectReward(1);
  await card._refresh();assert.strictEqual(v.calendarList.firstChild,calendar);
  hass.states["calendar.school"]=state("Later school","2026-03-29 18:00:00","2026-03-29 19:00:00");
  card.hass=hass;await flush();
  assert.equal(v.calendarList.firstChild.firstChild.textContent,"Football");
  assert.strictEqual(v.identity.querySelector("img.avatar"),avatar);
  assert.strictEqual(v.taskRows.get("10"),task);
  assert.strictEqual(task.querySelector("img.entry-art"),icon);
  assert.strictEqual(v.rewardRows.get("2"),reward);
  assert.equal(v.list.scrollTop,60);assert.equal(card._selectedRewardId,2);
  task._parts.button.click();await flush();
  assert.ok(calls.some(x=>x.action==="complete"&&x.child_id===1&&x.task_id===10));
});
test("calendar error is isolated and partial events remain",async()=>{
  const {create}=setup(),{hass}=hassFor();
  hass.states["calendar.school"]={state:"unavailable",attributes:{}};
  const card=create("familieopgaver-child-card");
  card.setConfig({child_id:1,calendar_entities:["calendar.school","calendar.sport"]});card.hass=hass;await flush();
  assert.equal(card._view.calendarMessage.textContent,"Calendar unavailable.");
  assert.equal(card._view.calendarList.children.length,1);
  assert.equal(card._view.taskRows.size,2);
});
test("visual editor emits config with selected child, calendars, modes and display settings",async()=>{
  const {registry}=setup(),{hass}=hassFor();
  const editor=registry.get("familieopgaver-family-card").getConfigElement();
  let config;editor.addEventListener("config-changed",e=>config=e.detail.config);
  editor.setConfig({type:"custom:familieopgaver-family-card",children:["Alex"]});editor.hass=hass;await flush();
  let selects=editor.shadowRoot.querySelectorAll("select");
  assert.equal(selects[0].value,"1");
  selects[1].value="calendar.school";selects[1].dispatchEvent({type:"change"});
  assert.deepEqual(clone(config.children[0].calendar_entities),["calendar.school"]);
  selects=editor.shadowRoot.querySelectorAll("select");selects[2].value="next";selects[2].dispatchEvent({type:"change"});
  assert.equal(config.children[0].calendar_mode,"next");
  const inputs=editor.shadowRoot.querySelectorAll("input");
  const taskToggle=inputs.filter(x=>x.type==="checkbox")[2];taskToggle.checked=false;taskToggle.dispatchEvent({type:"change"});
  assert.equal(config.children[0].show_tasks,false);
  const add=editor.shadowRoot.querySelectorAll("button").find(b=>b.textContent==="Add child");add.click();
  assert.equal(config.children.length,2);
  const child=registry.get("familieopgaver-child-card").getConfigElement();
  assert.equal(child.tagName,"FAMILIEOPGAVER-CARD-EDITOR");
});

test("both visual editors work when HA assigns hass before config and connects later",async()=>{
  const {create,registry,context}=setup(),{hass}=hassFor();
  for(const kind of ["child","family"]){
    const type="familieopgaver-"+kind+"-card";
    const klass=registry.get(type),editor=klass.getConfigElement();
    editor.isConnected=false;
    editor.hass=undefined;
    editor.hass=hass;
    editor.setConfig(kind==="family"?{children:["Alex"]}:{child_name:"Alex"});
    editor.isConnected=true;
    editor.connectedCallback();
    await flush();
    assert.equal(editor._config.type,"custom:"+type);
    assert.equal(editor.shadowRoot.querySelector("select").value,"1");
    assert.equal(editor.shadowRoot.querySelectorAll("fieldset").length,1);
    assert.equal(context.window.customCards.find(card=>card.type===type).preview,true);
  }
  assert.ok([...registry.keys()].indexOf("familieopgaver-card-editor") <
    [...registry.keys()].indexOf("familieopgaver-child-card"));
});
