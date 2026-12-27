/* Dashboard regression tests using a minimal simulated DOM and HA connection.
 * No Home Assistant instance or network required. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const {test}=require("node:test");
const source=fs.readFileSync("custom_components/familieopgaver/kitchen-card.js","utf8");
const now=Date.parse("2026-03-29T10:00:00Z");
function setup(){
  let currentTime=now;
  class TestDate extends Date {
    constructor(...args){super(...(args.length?args:[currentTime]));}
    static now(){return currentTime;}
  }
  const registry=new Map();
  class Element{
    constructor(tag=""){
      this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.attributes={};this._text="";
      this.className="";
      const priorities={};
      this.style={setProperty:(name,value,priority="")=>{this.style[name]=String(value);priorities[name]=priority;},
        getPropertyValue:name=>this.style[name]||"",getPropertyPriority:name=>priorities[name]||""};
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
    removeAttribute(k){delete this.attributes[k];}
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
    HTMLElement:Element,Date:TestDate,Intl,URLSearchParams,console,
    customElements:{get:name=>registry.get(name),define:(name,cls)=>registry.set(name,cls)},
    document:{createElement:tag=>registry.has(tag)?Object.assign(new (registry.get(tag))(),{tagName:tag.toUpperCase()}):new Element(tag)},
    window:{},CustomEvent:class{constructor(type,options){this.type=type;Object.assign(this,options);}},
    ResizeObserver:class{observe(){}disconnect(){}},
    setInterval:()=>1,clearInterval(){},setTimeout:()=>1,requestAnimationFrame:()=>1,
    crypto:{randomUUID:()=>"test-id"}
  });
  vm.runInContext(source+`\nthis.helpers={foTimestamp,foDateKey,foNormalizeCalendarEvent,foSelectCalendarEvents,foGetCalendar,foChildConfigs,foFontScale,foCalendarLabel,foDesign,foShadowColor};`,context);
  return {context,helpers:context.helpers,create:tag=>context.document.createElement(tag),registry,setTime:value=>{currentTime=value;}};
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
function hassFor(data=sample,includeAllDay=true){
  const calls=[];
  const hass={language:"en",config:{time_zone:"Europe/Copenhagen"},
    states:{"calendar.school":state("School","2026-03-29 12:30:00","2026-03-29 13:30:00"),
      "calendar.sport":state("Football","2026-03-29 15:00:00","2026-03-29 16:00:00"),
      "calendar.far":state("Holiday","2028-07-01 09:00:00","2028-07-01 10:00:00")},
    connection:{sendMessagePromise:async msg=>{calls.push(msg);return clone(data);}},
    callApi:async(method,path)=>{
      calls.push({method,path});
      const items=path.includes("school")?[event("School","2026-03-29T12:30:00+02:00","2026-03-29T13:30:00+02:00"),
        ...(includeAllDay?[{summary:"All day",start:{date:"2026-03-29"},end:{date:"2026-03-30"}}]:[])]:
        path.includes("sport")?[event("Football","2026-03-29T15:00:00+02:00","2026-03-29T16:00:00+02:00")]:[];
      const params=new URLSearchParams(path.split("?")[1]);
      return items.filter(e=>{
        const toTime=v=>Date.parse(v.dateTime||v.date+"T00:00:00"+(v.date==="2026-03-29"?"+01:00":"+02:00"));
        return toTime(e.start)<Date.parse(params.get("end"))&&toTime(e.end)>Date.parse(params.get("start"));
      });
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
  assert.deepEqual(clone(h.foSelectCalendarEvents(items,"next",now,tz).map(x=>x.title)),["All day"]);
});
test("next event uses HA's distant next event while checking the previous hour",async()=>{
  const {helpers:h}=setup(),{hass,calls}=hassFor(sample,false),tz=hass.config.time_zone;
  assert.equal((await h.foGetCalendar(hass,"calendar.far","next",tz,now))[0].title,"Holiday");
  assert.equal(calls.length,1,"query just the recent period before using the distant hint");
  const params=new URLSearchParams(calls[0].path.split("?")[1]);
  assert.equal(Date.parse(params.get("start")),now-3600000);
  assert.equal(Date.parse(params.get("end")),now+1);
  hass.states["calendar.school"]={...state("Current","2026-03-29 10:30:00","2026-03-29 13:00:00"),state:"on"};
  const events=await h.foGetCalendar(hass,"calendar.school","next",tz,now);
  assert.equal(h.foSelectCalendarEvents(events,"next",now,tz)[0].title,"Current");
  assert.equal(calls.length,2);
});
test("next mode keeps events through their end plus exactly one hour",()=>{
  const {helpers:h}=setup(),tz="Europe/Copenhagen";
  const items=[event("First","2026-03-29T10:00:00+02:00","2026-03-29T12:00:00+02:00"),
    event("Second","2026-03-29T12:30:00+02:00","2026-03-29T14:00:00+02:00")].map(e=>h.foNormalizeCalendarEvent(e,tz));
  const select=stamp=>h.foSelectCalendarEvents(items,"next",Date.parse(stamp),tz)[0]?.title;
  assert.equal(select("2026-03-29T10:00:00+02:00"),"First");
  assert.equal(select("2026-03-29T12:00:00+02:00"),"First");
  assert.equal(select("2026-03-29T12:59:59+02:00"),"First");
  assert.equal(select("2026-03-29T13:00:00+02:00"),"Second");
  assert.equal(select("2026-03-29T15:00:00+02:00"),undefined);
  assert.equal(h.foSelectCalendarEvents(items,"today",Date.parse("2026-03-29T15:30:00+02:00"),tz).length,2);
});
test("reload during grace period retrieves the ended event even when HA points to the future",async()=>{
  const {helpers:h}=setup(),{hass}=hassFor(sample,false),tz=hass.config.time_zone;
  hass.states["calendar.school"]=state("Next lesson","2026-03-29 15:00:00","2026-03-29 16:00:00");
  hass.callApi=async(method,path)=>{
    const params=new URLSearchParams(path.split("?")[1]);
    assert.equal(Date.parse(params.get("start")),now-3600000);
    return [event("Just finished","2026-03-29T10:00:00+02:00","2026-03-29T11:30:00+02:00")];
  };
  const events=await h.foGetCalendar(hass,"calendar.school","next",tz,now);
  assert.equal(h.foSelectCalendarEvents(events,"next",now,tz)[0].title,"Just finished");
  assert.equal(h.foSelectCalendarEvents(events,"next",Date.parse("2026-03-29T12:30:00+02:00"),tz)[0].title,"Next lesson");
});
test("the grace period crosses local midnight and DST using actual elapsed time",()=>{
  const {helpers:h}=setup(),tz="Europe/Copenhagen";
  const items=[event("Night","2026-10-24T23:15:00+02:00","2026-10-25T00:15:00+02:00"),
    event("Later","2026-10-25T02:30:00+01:00","2026-10-25T03:30:00+01:00")].map(e=>h.foNormalizeCalendarEvent(e,tz));
  assert.equal(h.foSelectCalendarEvents(items,"next",Date.parse("2026-10-25T01:14:59+02:00"),tz)[0].title,"Night");
  assert.equal(h.foSelectCalendarEvents(items,"next",Date.parse("2026-10-25T01:15:00+02:00"),tz)[0].title,"Later");
  const allDay=h.foNormalizeCalendarEvent({summary:"Whole day",start:{date:"2026-10-24"},end:{date:"2026-10-25"}},tz);
  assert.equal(h.foSelectCalendarEvents([allDay],"next",Date.parse("2026-10-25T00:59:59+02:00"),tz)[0].title,"Whole day");
});
test("child card displays a recently ended event and switches on its clock refresh",async()=>{
  const {create,setTime}=setup(),{hass}=hassFor(sample,false);
  hass.states["calendar.school"]=state("Next lesson","2026-03-29 15:00:00","2026-03-29 16:00:00");
  hass.callApi=async(method,path)=>{
    const params=new URLSearchParams(path.split("?")[1]);
    return Date.parse(params.get("start"))<Date.parse("2026-03-29T11:30:00+02:00")?
      [event("Just finished","2026-03-29T10:00:00+02:00","2026-03-29T11:30:00+02:00")]:[];
  };
  const card=create("familieopgaver-child-card");
  card.setConfig({child_id:1,calendar_entities:["calendar.school"],calendar_mode:"next"});card.hass=hass;
  await flush();const v=card._view;
  assert.equal(v.calendarList.firstChild.firstChild.textContent,"Just finished");
  setTime(Date.parse("2026-03-29T12:29:59+02:00"));
  await card._refreshCalendar();
  assert.equal(v.calendarList.firstChild.firstChild.textContent,"Just finished");
  setTime(Date.parse("2026-03-29T12:30:00+02:00"));
  await card._refreshCalendar();
  assert.equal(v.calendarList.firstChild.firstChild.textContent,"Next lesson");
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
  const {create}=setup(),{hass,calls}=hassFor(sample,false);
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
  let selects=editor.shadowRoot.querySelector("fieldset").querySelectorAll("select");
  assert.equal(selects[0].value,"1");
  selects[1].value="calendar.school";selects[1].dispatchEvent({type:"change"});
  assert.deepEqual(clone(config.children[0].calendar_entities),["calendar.school"]);
  selects=editor.shadowRoot.querySelector("fieldset").querySelectorAll("select");selects[2].value="next";selects[2].dispatchEvent({type:"change"});
  assert.equal(config.children[0].calendar_mode,"next");
  const inputs=editor.shadowRoot.querySelector("fieldset").querySelectorAll("input");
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
    assert.equal(editor.shadowRoot.querySelector("fieldset").querySelector("select").value,"1");
    assert.equal(editor.shadowRoot.querySelectorAll("fieldset").length,1);
    assert.equal(context.window.customCards.find(card=>card.type===type).preview,true);
  }
  assert.ok([...registry.keys()].indexOf("familieopgaver-card-editor") <
    [...registry.keys()].indexOf("familieopgaver-child-card"));
});


test("appearance defaults remain compatible, values are bounded and zero opacity is valid",()=>{
  const {helpers:h}=setup();
  const defaults=h.foDesign({});
  assert.equal(defaults.opacity,100);assert.equal(defaults.shadow,false);assert.equal(defaults.radius,-1);
  assert.equal(defaults.bodyFont,"theme");assert.equal(defaults.headingFont,"body");
  assert.equal(defaults.animations,true);assert.equal(defaults.cardShadow,true);
  const design=h.foDesign({background_opacity:0,shadow_strength:200,background_blur:-3,corner_radius:0,icon_scale:100,font_family:"bad;css"});
  assert.equal(design.opacity,0);assert.equal(design.shadow,true);assert.equal(design.strength,100);
  assert.equal(design.blur,0);assert.equal(design.radius,0);assert.equal(design.iconScale,1.4);assert.equal(design.bodyFont,"theme");
  assert.equal(h.foDesign({background_opacity:10,text_shadow:false}).shadow,false);
  assert.equal(h.foDesign({text_shadow:true}).shadow,true);
});
test("family appearance inherits and applies per child without replacing live rows or fetching data",async()=>{
  const {create}=setup(),{hass,calls}=hassFor();
  hass.themes={darkMode:true};
  const family=create("familieopgaver-family-card");
  const config={children:["Alex",{child_id:2,background_opacity:90,font_family:"chewy"}],background_opacity:30,font_family:"bubblegum",heading_font_family:"lilita",avatar_scale:1.2,icon_scale:.8,shadow_strength:80,background_blur:8,corner_radius:0,show_card_border:false,show_card_shadow:false,animations:false,task_spacing:4};
  family.setConfig(config);family.hass=hass;await flush();
  const [a,b]=family._children,task=a._view.taskRows.get("10"),count=calls.length;
  assert.equal(a.style["--fo-background-opacity"],"0.3");assert.equal(b.style["--fo-background-opacity"],"0.9");
  assert.match(a.style["--fo-text-shadow"],/rgba\(0,0,0,0.8\)/);
  assert.match(a.style["--fo-body-font"],/Bubblegum Sans/);assert.match(b.style["--fo-body-font"],/Chewy/);
  assert.match(a.style["--fo-heading-font"],/Lilita One/);
  for(const [key,value] of Object.entries({"--fo-avatar-scale":"1.2","--fo-icon-scale":"0.8","--fo-backdrop":"blur(8px)","--fo-radius":"0px","--fo-border-width":"0px","--fo-card-shadow":"none","--fo-task-spacing":"4px"}))assert.equal(a.style[key],value);
  assert.equal(a.getAttribute("data-fo-static"),"");
  family.setConfig({...config,background_opacity:0,text_shadow:false,animations:true});
  assert.strictEqual(family._children[0],a);assert.strictEqual(a._view.taskRows.get("10"),task);
  assert.equal(a.style["--fo-background-opacity"],"0");assert.equal(a.style["--fo-text-shadow"],"none");
  assert.equal(a.getAttribute("data-fo-static"),null);assert.equal(calls.length,count);
  family.setConfig({...config,text_shadow:true});
  hass.themes.darkMode=false;family.hass=hass;
  assert.match(a.style["--fo-text-shadow"],/rgba\(255,255,255,/);
  assert.equal(a.style.opacity,undefined,"never fade the content");
});
test("visual appearance controls emit family defaults and per-child overrides; reset restores inheritance",async()=>{
  const {registry}=setup(),{hass}=hassFor();
  const editor=registry.get("familieopgaver-family-card").getConfigElement();
  let config;editor.addEventListener("config-changed",e=>config=e.detail.config);
  editor.setConfig({type:"custom:familieopgaver-family-card",children:["Alex",{child_id:2}]});editor.hass=hass;await flush();
  const sections=()=>editor.shadowRoot.querySelectorAll("details");
  const change=(panel,index,value)=>{
    const el=panel.querySelectorAll("input").filter(x=>x.type==="range")[index];
    el.value=String(value);el.dispatchEvent({type:"change"});
  };
  change(sections()[0],1,30);assert.equal(config.background_opacity,30);
  let font=sections()[0].querySelectorAll("select")[0];font.value="chewy";font.dispatchEvent({type:"change"});
  assert.equal(config.font_family,"chewy");
  change(sections()[1],1,0);assert.equal(config.children[0].background_opacity,0);
  assert.equal(config.background_opacity,30);
  sections()[1].querySelectorAll("button").find(b=>b.textContent==="Use family defaults").click();
  assert.equal(config.children[0].background_opacity,undefined);assert.equal(config.children[0].child_name,"Alex");
  const child=registry.get("familieopgaver-child-card").getConfigElement();
  child.addEventListener("config-changed",e=>config=e.detail.config);
  child.setConfig({type:"custom:familieopgaver-child-card",child_name:"Alex",calendar_entities:["calendar.school"]});
  change(child.shadowRoot.querySelector("details"),1,0);
  assert.equal(config.background_opacity,0);
  assert.deepEqual(clone(config.calendar_entities),["calendar.school"]);
});

test("action troll buttons use independent, validated colors and transparent defaults",()=>{
  const {helpers:h}=setup();
  const defaults=h.foDesign({});
  assert.equal(defaults.actionOpacity,0);
  assert.equal(defaults.taskActionColor,"");
  assert.equal(defaults.rewardActionColor,"");
  assert.equal(defaults.actionShadow,true);
  assert.equal(defaults.actionScale,1);
  assert.equal(h.foDesign({icon_scale:.8}).actionScale,.8);
  const design=h.foDesign({task_action_color:"#ABc123",reward_action_color:"red; background:url(x)",action_background_opacity:200,action_icon_scale:5,action_icon_shadow:false});
  assert.equal(design.taskActionColor,"#abc123");
  assert.equal(design.rewardActionColor,"");
  assert.equal(design.actionOpacity,100);
  assert.equal(design.actionScale,1.5);
  assert.equal(design.actionShadow,false);
});

test("actions remain image-only, accessible and independently styled without replacing rows",async()=>{
  const {create}=setup();
  const data={...sample,complete_icon_image:"data:image/png;base64,abc",redeem_icon_image:"data:image/png;base64,def"};
  const {hass,calls}=hassFor(data);
  const family=create("familieopgaver-family-card");
  const config={children:["Alex",{child_id:2,task_action_color:"#ff0000",action_icon_shadow:false}],
    task_action_color:"#00ff00",reward_action_color:"#ffaa00",action_background_opacity:0,action_icon_scale:1.2};
  family.setConfig(config);family.hass=hass;await flush();
  const [a,b]=family._children,task=a._view.taskRows.get("10"),reward=a._view.rewardRows.get("1");
  const taskButton=task._parts.button,rewardButton=reward._parts.button;
  assert.match(taskButton.className,/task-action/);
  assert.match(rewardButton.className,/reward-action/);
  assert.match(taskButton.className,/action-icon-button/);
  assert.match(rewardButton.className,/action-icon-button/);
  assert.equal(taskButton.children.length,2,"only artwork and non-interactive backdrop");
  const art=taskButton.querySelector("img.fo-action-art"),backdrop=taskButton.querySelector(".fo-action-backdrop");
  assert.ok(art);assert.ok(backdrop);
  assert.equal(backdrop.getAttribute("aria-hidden"),"true");
  assert.equal(backdrop.style.getPropertyValue("background"),"var(--fo-task-action-color)");
  assert.equal(backdrop.style.getPropertyValue("opacity"),"var(--fo-action-background-opacity)");
  assert.equal(backdrop.style.getPropertyPriority("background"),"important");
  assert.equal(taskButton.style.getPropertyValue("background"),"transparent");
  for(const key of ["background","border","box-shadow","padding","appearance"])assert.equal(taskButton.style.getPropertyPriority(key),"important");
  assert.equal(art.style.getPropertyValue("filter"),"var(--fo-task-action-shadow)");
  assert.equal(art.style.getPropertyPriority("filter"),"important");
  assert.equal(taskButton.textContent,"");
  assert.equal(taskButton.getAttribute("aria-label"),"Completed");
  assert.equal(rewardButton.getAttribute("aria-label"),"Redeem Reward 1");
  assert.equal(a.style["--fo-task-action-color"],"#00ff00");
  assert.equal(a.style["--fo-reward-action-color"],"#ffaa00");
  assert.equal(a.style["--fo-action-background-opacity"],"0");
  assert.equal(a.style["--fo-action-icon-scale"],"1.2");
  assert.match(a.style["--fo-task-action-shadow"],/#00ff00/);
  assert.match(a.style["--fo-reward-action-shadow"],/#ffaa00/);
  assert.equal(b.style["--fo-task-action-color"],"#ff0000");
  assert.match(b.style["--fo-task-action-shadow"],/#ff0000/);assert.doesNotMatch(b.style["--fo-task-action-shadow"],/#0005/);
  const count=calls.length;
  family.setConfig({...config,action_background_opacity:35,action_icon_shadow:false});
  assert.strictEqual(a._view.taskRows.get("10"),task);
  assert.strictEqual(a._view.rewardRows.get("1"),reward);
  assert.equal(a.style["--fo-action-background-opacity"],"0.35");
  assert.match(a.style["--fo-reward-action-shadow"],/#ffaa00/);
  assert.doesNotMatch(a.style["--fo-reward-action-shadow"],/#0005/);
  assert.strictEqual(taskButton.querySelector(".fo-action-backdrop"),backdrop);
  assert.equal(calls.length,count);
  taskButton.click();await flush();
  rewardButton.click();await flush();
  assert.ok(calls.some(x=>x.action==="complete"&&x.child_id===1&&x.task_id===10));
  assert.ok(calls.some(x=>x.action==="redeem"&&x.child_id===1&&x.reward_id===1));
});

test("action editor persists two colors, opacity, scale and shadow at both scopes",async()=>{
  const {registry}=setup(),{hass}=hassFor();
  const editor=registry.get("familieopgaver-family-card").getConfigElement();
  let config;editor.addEventListener("config-changed",e=>config=e.detail.config);
  editor.setConfig({type:"custom:familieopgaver-family-card",children:["Alex"]});editor.hass=hass;await flush();
  const panel=index=>editor.shadowRoot.querySelectorAll("details")[index];
  function color(index,which,value){
    const input=panel(index).querySelectorAll("input").filter(el=>el.type==="color"&&["Task button color","Reward button color"].includes(el.getAttribute("aria-label")))[which];
    input.value=value;input.dispatchEvent({type:"change"});
  }
  color(0,0,"#123456");color(0,1,"#abcdef");
  assert.equal(config.task_action_color,"#123456");
  assert.equal(config.reward_action_color,"#abcdef");
  const ranges=()=>panel(0).querySelectorAll("input").filter(el=>el.type==="range");
  let opacity=ranges().at(-2);opacity.value="25";opacity.dispatchEvent({type:"change"});
  let size=ranges().at(-1);size.value="125";size.dispatchEvent({type:"change"});
  let shadow=panel(0).querySelectorAll("input").filter(el=>el.type==="checkbox").at(-1);
  shadow.checked=false;shadow.dispatchEvent({type:"change"});
  assert.equal(config.action_background_opacity,25);
  assert.equal(config.action_icon_scale,1.25);
  assert.equal(config.action_icon_shadow,false);
  color(1,0,"#789abc");
  assert.equal(config.children[0].task_action_color,"#789abc");
  assert.equal(config.task_action_color,"#123456");
  panel(1).querySelectorAll("button").find(b=>b.textContent==="Use theme color").click();
  assert.equal(config.children[0].task_action_color,"");
  panel(1).querySelectorAll("button").find(b=>b.textContent==="Use family defaults").click();
  assert.equal(config.children[0].task_action_color,undefined);
  assert.equal(config.children[0].child_name,"Alex");
  assert.equal(config.task_action_color,"#123456");
});

test("action buttons retain readable fallback labels and reward gating if no artwork is available",async()=>{
  const {create}=setup(),data=clone(sample);
  data.children[0].coins=0;
  const {hass}=hassFor(data);
  const card=create("familieopgaver-child-card");card.setConfig({child_id:1});card.hass=hass;await flush();
  const task=card._view.taskRows.get("10")._parts.button,reward=card._view.rewardRows.get("1")._parts.button;
  assert.equal(task.textContent,"Completed");
  assert.equal(reward.textContent,"Redeem");
  assert.doesNotMatch(task.className,/action-icon-button/);
  assert.ok(task.querySelector(".fo-action-backdrop"));
  assert.equal(task.style.getPropertyValue("background"),"transparent");
  card.setConfig({child_id:1,task_action_color:"#ff0000",action_background_opacity:0,action_icon_shadow:false});
  assert.equal(card.style["--fo-task-action-label"],"#ff0000");
  assert.equal(card.style["--fo-action-background-opacity"],"0");
  assert.equal(task.textContent,"Completed");
  assert.equal(reward.disabled,true);
});

test("card background uses an independent theme-overriding backdrop with separate opacity",async()=>{
  const {create,helpers:h}=setup(),{hass,calls}=hassFor();
  assert.equal(h.foDesign({}).cardBackgroundColor,"");
  assert.equal(h.foDesign({card_background_color:"url(x)"}).cardBackgroundColor,"");
  const family=create("familieopgaver-family-card");
  const config={children:["Alex",{child_id:2,card_background_color:"#ABCDEF",background_opacity:75}],
    card_background_color:"#112233",background_opacity:0};
  family.setConfig(config);family.hass=hass;await flush();
  const [a,b]=family._children,card=a._view.card,layer=card.querySelector(".fo-card-backdrop"),row=a._view.taskRows.get("10"),count=calls.length;
  assert.ok(layer);assert.equal(layer.getAttribute("aria-hidden"),"true");
  assert.equal(card.style.getPropertyValue("background"),"transparent");
  assert.equal(card.style.getPropertyPriority("background"),"important");
  assert.equal(card.style.getPropertyValue("--ha-card-background"),"transparent");
  assert.equal(card.style.getPropertyPriority("--ha-card-background"),"important");
  assert.equal(layer.style.getPropertyValue("background"),"var(--fo-card-surface)");
  assert.equal(layer.style.getPropertyValue("opacity"),"var(--fo-background-opacity)");
  assert.equal(layer.style.getPropertyPriority("opacity"),"important");
  assert.equal(a.style["--fo-card-surface"],"#112233");
  assert.equal(a.style["--fo-background-opacity"],"0");
  assert.equal(a.style.getPropertyPriority("--fo-card-surface"),"important");
  assert.equal(b.style["--fo-card-surface"],"#abcdef");
  assert.equal(b.style["--fo-background-opacity"],"0.75");
  assert.equal(card.style.opacity,undefined);
  family.setConfig({...config,card_background_color:"",background_opacity:45});
  assert.strictEqual(a._view.card,card);assert.strictEqual(card.querySelector(".fo-card-backdrop"),layer);
  assert.strictEqual(a._view.taskRows.get("10"),row);
  assert.equal(a.style["--fo-card-surface"],"var(--fo-surface)");
  assert.equal(a.style["--fo-background-opacity"],"0.45");
  assert.equal(b.style["--fo-card-surface"],"#abcdef");
  assert.equal(calls.length,count);
});

test("card color picker and explicit theme reset work separately from action colors",async()=>{
  const {registry}=setup(),{hass}=hassFor();
  const editor=registry.get("familieopgaver-child-card").getConfigElement();
  let config;editor.addEventListener("config-changed",e=>config=e.detail.config);
  editor.setConfig({type:"custom:familieopgaver-child-card",child_name:"Alex",task_action_color:"#ff0000"});
  editor.hass=hass;await flush();
  const input=()=>editor.shadowRoot.querySelectorAll("input").find(x=>x.type==="color"&&x.getAttribute("aria-label")==="Card background color");
  const buttons=()=>input().parentNode.querySelectorAll("button");
  buttons().find(x=>x.textContent==="Use selected color").click();
  assert.equal(config.card_background_color,"#26313c");
  assert.equal(config.task_action_color,"#ff0000");
  const picker=input();picker.value="#113366";picker.dispatchEvent({type:"change"});
  assert.equal(config.card_background_color,"#113366");
  buttons().find(x=>x.textContent==="Use theme color").click();
  assert.equal(config.card_background_color,"");
  assert.equal(config.task_action_color,"#ff0000");
});
