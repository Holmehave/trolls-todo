const FO_EN = {"Godt klaret!":"Well done!","Ønske sendt!":"Request sent!","Belønning godkendt!":"Reward approved!","Indlæser…":"Loading…","Barnet blev ikke fundet. Vælg et barn i kortets redigering.":"Child not found. Select a child in the card editor.","Dagens opgaver":"Today's tasks","Ingen opgaver i dag.":"No tasks today.","Udført":"Completed","Afventer forældregodkendelse":"Awaiting parent approval","Indløs belønninger":"Redeem rewards","Ingen belønninger tilgængelige.":"No rewards available.","Indløs":"Redeem","Belønning ":"Reward "," af ":" of "};
Object.assign(FO_EN, {"Kalender i dag":"Today's calendar","Næste begivenhed":"Next event","Ingen begivenheder i dag.":"No events today.","Ingen kommende begivenheder fundet.":"No upcoming events found.","Kalenderen kunne ikke hentes.":"Calendar unavailable.","Hele dagen":"All day","Kalender indlæses…":"Loading calendar…","Barn":"Child","Vælg mindst ét barn.":"Select at least one child."});
const foTr = (data, text) => data?.language === 'en' ? (FO_EN[text] || text) : text;
/* Familieopgaver child cards: only children act from Home Assistant.
 * Parents review pending chores in the original Familieopgaver app.
 */
const FO_STYLE = `
/* Inherit the active Home Assistant theme. */
:host{
  display:block;
  box-sizing:border-box;
  height:100%;
  min-width:0;
  font-size:calc(clamp(14.4px,.96vw,18.4px) * var(--fo-text-scale,1));
  color:var(--primary-text-color);
  font-family:var(--fo-body-font,var(--paper-font-body1_-_font-family,inherit));
  --fo-surface:var(--ha-card-background,var(--card-background-color,var(--primary-background-color)));
  --fo-line:var(--ha-card-border-color,var(--divider-color));
  --fo-quiet:var(--secondary-background-color,var(--card-background-color));
  --fo-accent:var(--primary-color);
  --fo-accent-fill:var(--primary-color);
  --fo-accent-on:var(--text-primary-color,#fff);
}
ha-card{
  position:relative;
  display:flex;
  flex-direction:column;
  box-sizing:border-box;
  height:100%;
  min-height:0;
  overflow:hidden;
  padding:clamp(14px,1.3vw,24px);
  color:inherit;
  background:transparent;
  isolation:isolate;
  border:var(--fo-border-width,var(--ha-card-border-width,1px)) solid var(--fo-line);
  border-radius:var(--fo-radius,var(--ha-card-border-radius,20px));
  box-shadow:var(--fo-card-shadow,var(--ha-card-box-shadow,none));
  backdrop-filter:var(--fo-backdrop,none);
  text-shadow:var(--fo-text-shadow,none);
}
/* The dedicated backdrop element is styled directly, not by HA's ha-card
   background or pseudo-elements. The content is never made translucent. */
ha-card::before,ha-card::after{content:none!important;background:none!important}
h2,h3{font-family:var(--fo-heading-font,inherit)}
h2{font-size:calc(clamp(22.4px,1.6vw,30.4px) * var(--fo-text-scale,1));font-weight:750;margin:0;line-height:1.13}
h3{margin:20px 0 10px;font-size:calc(clamp(16.8px,1.12vw,21.6px) * var(--fo-text-scale,1));font-weight:700}
.identity{display:flex;align-items:center;gap:16px;min-width:0}
.avatar{width:calc(clamp(76px,5.2vw,102px) * var(--fo-avatar-scale,1));height:calc(clamp(76px,5.2vw,102px) * var(--fo-avatar-scale,1));flex-shrink:0;object-fit:contain;border-radius:50%;background:transparent;border:0}
.avatar-fallback{display:grid;place-items:center;font-size:calc(2rem * var(--fo-text-scale,1));font-weight:700;background:var(--fo-quiet);border:1px solid var(--fo-line)}
.top{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:100px;flex-wrap:wrap}
[hidden]{display:none!important}
.calendar-section{flex:0 1 auto;min-height:0;max-height:30%;overflow-y:auto;overflow-wrap:anywhere;scrollbar-width:thin}
.calendar-section h3{margin:12px 0 6px}
.calendar-row{padding:5px 0;border-bottom:1px solid var(--fo-line)}
.calendar-row:last-child{border-bottom:0}
.calendar-time{color:var(--secondary-text-color);font-size:.85em}
.calendar-message{margin:4px 0;color:var(--secondary-text-color)}
.tasks-section{display:flex;flex-direction:column;flex:1 1 0;min-height:0;overflow:hidden}
.tasks-section h3{flex-shrink:0}
.tasks-list{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;
  scrollbar-width:none;touch-action:pan-y;padding-right:0}
.tasks-list::-webkit-scrollbar{display:none}
.task-nav{flex:none;min-height:36px;height:36px;width:100%;min-width:0;padding:0;border:0;background:transparent;display:grid;place-items:center}
.task-nav[hidden]{display:none}
.task-nav svg{width:44px;height:32px;pointer-events:none}
.task-item{gap:9px;align-items:flex-start}
.task-info{flex:1;min-width:0;overflow-wrap:anywhere}
.task-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
.task-heading .entry-title{flex:1;min-width:0}
.task-reward{flex-shrink:0;white-space:nowrap;font-size:calc(clamp(14.4px,.96vw,18.4px) * var(--fo-text-scale,1));font-weight:650;color:var(--fo-accent)}
.task-comment{margin:5px 0 0 0;padding:0;border:0;background:transparent;color:var(--secondary-text-color);
  min-height:30px;min-width:0;width:100%;display:flex;align-items:center;gap:4px;
  cursor:pointer;text-align:left;font:inherit;font-size:calc(clamp(12.8px,.84vw,16px) * var(--fo-text-scale,1));font-weight:400}
.task-comment .comment-text{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.task-comment.expanded .comment-text{overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere}
.task-comment .comment-chevron{flex-shrink:0;font-size:calc(1.15rem * var(--fo-text-scale,1));line-height:1}
.task-action{margin-top:0}
.task-item .pill{font-size:calc(.8rem * var(--fo-text-scale,1));margin-top:8px;white-space:nowrap}

.rewards-section{flex:0 0 auto;min-height:0;margin-top:auto;padding-top:8px}
.rewards-section h3{margin-top:12px}
/* One reward at a time, with swipe and dot navigation. */
.reward-carousel{min-width:0}
.reward-window{min-width:0;touch-action:pan-y;overflow:hidden}
.reward-track{display:flex;transition:transform 800ms cubic-bezier(.45,0,.25,1)}
.reward-track .item{flex:0 0 100%;box-sizing:border-box;min-width:0;border:0;gap:8px;flex-wrap:nowrap;padding-inline-end:7px}
.reward-track .task-heading{flex:1}
.reward-track .action-icon-button{width:max(44px,calc(56px * var(--fo-action-icon-scale,1)));height:max(44px,calc(56px * var(--fo-action-icon-scale,1)))}
.reward-track button:not(.action-icon-button){min-width:0;padding:8px}
.reward-indicators{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0;min-height:22px;margin-top:3px}
.reward-dot{display:grid;place-items:center;width:24px;height:28px;min-width:24px;min-height:28px;padding:0;border:0;background:transparent}
.reward-dot::after{content:"";width:8px;height:8px;border-radius:50%;background:var(--fo-line)}
.reward-dot.current::after{width:10px;height:10px;background:var(--fo-accent)}
@media(prefers-reduced-motion:reduce){.reward-track{transition:none}}

.item>div:first-child{min-width:0;overflow-wrap:anywhere}
@media(min-width:700px) and (max-width:1450px){.top{align-items:flex-start}.coins{font-size:calc(1.1rem * var(--fo-text-scale,1))}}
.coins{font-weight:750;font-size:calc(clamp(20px,1.36vw,25.6px) * var(--fo-text-scale,1));white-space:nowrap;color:var(--fo-accent)}
.item{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-bottom:1px solid var(--fo-line)}
.item:last-child{border-bottom:0}
.task-item{padding-block:var(--fo-task-spacing,12px);padding-inline-end:7px}
.entry-title{display:flex;align-items:center;gap:12px;min-width:0}
.entry-art{width:calc(clamp(63px,4.5vw,81px) * var(--fo-icon-scale,1));height:calc(clamp(63px,4.5vw,81px) * var(--fo-icon-scale,1));object-fit:contain;flex-shrink:0;background:transparent}
.entry-title .name{min-width:0;overflow-wrap:anywhere}
.name{font-weight:650;font-size:calc(clamp(15.2px,1vw,19.2px) * var(--fo-text-scale,1));line-height:1.3}
.meta{font-size:calc(.94rem * var(--fo-text-scale,1));color:var(--secondary-text-color);margin-top:5px}
button{
  border:1px solid var(--fo-accent);
  border-radius:var(--ha-button-border-radius,12px);
  background:var(--fo-accent-fill);
  color:var(--fo-accent-on);
  min-height:52px;
  min-width:112px;
  padding:10px 15px;
  font:inherit;
  text-shadow:inherit;
  font-weight:600;
  cursor:pointer;
  transition:opacity .15s ease;
}
/* Let the original troll artwork be the entire interactive surface.
   The button and its independent background layer are painted directly below. */
.task-action::before,.task-action::after,.reward-action::before,.reward-action::after{content:none!important;background:none!important}
.action-icon-button{
  min-width:44px;
  min-height:44px;
  width:max(44px,calc(76px * var(--fo-action-icon-scale,1)));
  height:max(44px,calc(76px * var(--fo-action-icon-scale,1)));
  box-sizing:border-box;
  padding:0;
  border:0;
  background:transparent;
  display:grid;
  place-items:center;
  flex-shrink:0;
  transition:opacity .15s ease,transform .15s ease;
}
.action-icon-button img{
  display:block;
  width:100%;
  height:100%;
  min-width:0;min-height:0;
  object-fit:contain;
  pointer-events:none;
}
.task-action:focus-visible{outline-color:var(--fo-task-action-color,var(--fo-accent))}
.reward-action:focus-visible{outline-color:var(--fo-reward-action-color,var(--fo-accent))}
.action-icon-button:active:not(:disabled){transform:scale(.92)}
@media(prefers-reduced-motion:reduce){.action-icon-button:active:not(:disabled){transform:none}}
:host([data-fo-static]) .action-icon-button:active:not(:disabled){transform:none}

.celebration-overlay{
  position:absolute;inset:0;z-index:20;display:flex;
  align-items:center;justify-content:center;flex-direction:column;gap:7px;
  pointer-events:none;overflow:hidden;border-radius:inherit;
  background:color-mix(in srgb,var(--fo-card-surface,var(--fo-surface)),transparent 25%);
  animation:fo-celebrate-fade 2.8s ease-out both;
}
.celebration-overlay img{max-width:min(80%,230px);max-height:42%;object-fit:contain;filter:drop-shadow(0 5px 8px #0003);animation:fo-celebrate-pop .6s cubic-bezier(.2,1.4,.4,1) both}
.celebration-overlay.approved img{max-width:min(90%,290px);max-height:55%}
.celebration-overlay strong{font-size:calc(clamp(1.4rem,2vw,2rem) * var(--fo-text-scale,1));font-weight:800;text-align:center;color:var(--primary-text-color);text-shadow:0 2px 6px var(--fo-surface)}
.celebration-stars{font-size:calc(2rem * var(--fo-text-scale,1));color:#e3aa42;animation:fo-celebrate-pop .75s both}
@keyframes fo-celebrate-pop{from{transform:translateY(25px) scale(.5);opacity:0}to{transform:none;opacity:1}}
@keyframes fo-celebrate-fade{0%,75%{opacity:1}100%{opacity:0}}
@media(prefers-reduced-motion:reduce){
  .celebration-overlay,.celebration-overlay img,.celebration-stars{animation:none}
}
button:focus-visible,summary:focus-visible{
  outline:2px solid var(--fo-accent);
  outline-offset:3px;
}
button:disabled{opacity:.42;cursor:default}
.actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.note{font-size:calc(clamp(14.4px,.96vw,18.4px) * var(--fo-text-scale,1));color:var(--secondary-text-color)}
.error{color:var(--error-color,#b00020)}
details{max-width:100%}
summary{cursor:pointer;color:var(--fo-accent)}
.pill{font-size:calc(.92rem * var(--fo-text-scale,1));color:var(--warning-color,var(--secondary-text-color))}
@media (max-width:430px){
  .avatar{width:calc(72px * var(--fo-avatar-scale,1));height:calc(72px * var(--fo-avatar-scale,1))}
  h2{font-size:calc(20.8px * var(--fo-text-scale,1))}
  ha-card{padding:16px}
  .item{flex-wrap:wrap}
  .item>button{margin-left:auto}
}
@media (prefers-reduced-motion:reduce){button{transition:none}}
:host([data-fo-static]) .reward-track,:host([data-fo-static]) button{transition:none}
:host([data-fo-static]) .celebration-overlay,:host([data-fo-static]) .celebration-overlay img,:host([data-fo-static]) .celebration-stars{animation:none}

`;
const foWoodArrow=(up,click)=>{
  const button=foButton("",click);
  button.className="task-nav";
  button.hidden=true;
  button.setAttribute("aria-label",up?"Forrige opgaver":"Flere opgaver");
  button.innerHTML='<svg viewBox="0 0 100 90" aria-hidden="true"><g transform="'+(up?'rotate(180 50 45)':'')+'"><path d="M17 29 Q12 25 18 19 Q24 14 31 21 L50 39 L70 21 Q77 15 83 21 Q88 27 82 34 L57 62 Q50 69 43 62 Z" fill="#79583d" stroke="#513d2d" stroke-width="2.5"/><path d="M22 25 L50 51 L78 25" fill="none" stroke="#ad8961" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
  return button;
};
const foAnimateScroll=(el,target,animate=true)=>{
  const start=el.scrollTop,begin=performance.now();
  const token=el._foScrollToken=(el._foScrollToken||0)+1;
  if(!animate||matchMedia("(prefers-reduced-motion: reduce)").matches){el.scrollTop=target;return;}
  const frame=now=>{
    if(!el.isConnected||el._foScrollToken!==token)return;
    const t=Math.min(1,(now-begin)/800);
    el.scrollTop=start+(target-start)*(t*t*(3-2*t));
    if(t<1)requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
const FO_LABELS = {open:"Ikke udført",pending:"Afventer forælder",done:"Godkendt",planned:"Planlagt"};
// Keep unfinished, expired chores off the child's dashboard without hiding
// completed chores or parent approval requests. Match the app's time slots.
const FO_PERIOD_END_HOURS = {morning:11,midday:16,evening:24,any:24};
const foCurrentAppHour = () => Number(new Intl.DateTimeFormat("en-GB",{
  timeZone:"Europe/Copenhagen",hour:"2-digit",hourCycle:"h23"
}).format(new Date()));
const foTaskIsVisible = (task, hour) => {
  if(task.status!=="open")return false;
  const end=FO_PERIOD_END_HOURS[task.period];
  return end===undefined || hour<end;
};
const foText = (tag, content, cls) => {
  const el=document.createElement(tag); el.textContent=content ?? "";
  if(cls)el.className=cls; return el;
};
const foButton=(label,click,disabled=false)=>{
  const el=foText("button",label);el.type="button";el.disabled=disabled;
  el.addEventListener("click",click);return el;
};
const foEntryTitle=(title,image)=>{
  const row=foText("div","","entry-title");
  if(typeof image==="string" && image.startsWith("data:image/webp;base64,")) {
    const icon=document.createElement("img");
    icon.className="entry-art";
    icon.src=image;
    icon.alt="";
    icon.setAttribute("aria-hidden","true");
    row.append(icon);
  }
  row.append(foText("div",title,"name"));
  return row;
};
const FO_DISPLAY_KEYS=["show_avatar","show_coins","show_tasks","show_rewards","show_calendar"];
const foNumber=(value,min,max,fallback)=>{
  if(value===undefined||value===null||value===""||typeof value==="boolean")return fallback;
  const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;
};
const foFontScale=config=>foNumber(config?.font_scale,.7,1.5,1);
const FO_FONT_FILES={
  bubblegum:["Bubblegum Sans","BubblegumSans-Regular.ttf"],
  chewy:["Chewy","Chewy-Regular.ttf"],
  lilita:["Lilita One","LilitaOne-Regular.ttf"]
};
const FO_DESIGN_KEYS=["font_scale","font_family","heading_font_family","background_opacity","text_shadow","shadow_strength","avatar_scale","icon_scale","background_blur","corner_radius","show_card_border","show_card_shadow","animations","task_spacing","task_action_color","reward_action_color","action_background_opacity","action_icon_scale","action_icon_shadow","card_background_color"];
// Accept only color-picker hex values; do not inject arbitrary CSS from YAML.
const foActionColor=value=>typeof value==="string"&&/^#[0-9a-f]{6}$/i.test(value)?value.toLowerCase():"";
// Only Trolls-owned nodes are reset; the rest of the HA theme is untouched.
const foImportant=(el,styles)=>{
  for(const [key,value] of Object.entries(styles)){
    const str=String(value);
    if(el.style.getPropertyValue?.(key)!==str||el.style.getPropertyPriority?.(key)!=="important")
      el.style.setProperty(key,str,"important");
  }
};
const foOwnBackground=(parent,cls,color,opacity)=>{
  let layer=parent.querySelector("."+cls);
  if(!layer){
    layer=foText("span","",cls);
    layer.setAttribute("aria-hidden","true");parent.prepend(layer);
  }
  foImportant(parent,{background:"transparent","background-image":"none",position:"relative",isolation:"isolate"});
  foImportant(layer,{position:"absolute",inset:"0",display:"block","z-index":"-1","pointer-events":"none",
    "border-radius":"inherit",background:color,opacity});
  return layer;
};
const foActionGlow=(color,shadow)=>{
  const filters=[];
  // Color coding is independent of the optional neutral depth shadow.
  if(color)filters.push(`drop-shadow(0 0 2px ${color})`,`drop-shadow(0 0 5px ${color})`);
  if(shadow)filters.push("drop-shadow(0 2px 3px #0005)");
  return filters.join(" ")||"none";
};
const foActionLabel=(color,opacity)=>{
  if(!color)return "var(--primary-text-color)";
  if(opacity<40)return color;
  const [r,g,b]=color.slice(1).match(/../g).map(x=>parseInt(x,16));
  return .299*r+.587*g+.114*b>145?"#161616":"#fff";
};
const foPaintAction=(button,reward,icon)=>{
  const kind=reward?"reward":"task";
  foOwnBackground(button,"fo-action-backdrop",`var(--fo-${kind}-action-color)`,"var(--fo-action-background-opacity)");
  foImportant(button,{appearance:"none","-webkit-appearance":"none",border:"0","box-shadow":"none",
    overflow:"visible",color:`var(--fo-${kind}-action-label)`,padding:icon?"0":"8px"});
  if(icon)foImportant(icon,{filter:`var(--fo-${kind}-action-shadow)`,background:"transparent",width:"100%",height:"100%","object-fit":"contain"});
};
const foFontChoice=(value,heading=false)=>Object.hasOwn(FO_FONT_FILES,value)?value:heading&&value!=="theme"?"body":"theme";
const foFontLoads=new Set();
// Use the document font set rather than @font-face inside shadow DOM (which
// is not reliably supported by all browsers). Never contact an external host.
const foFontStack=(choice,fallback)=>{
  const font=Object.hasOwn(FO_FONT_FILES,choice)?FO_FONT_FILES[choice]:null;
  if(!font)return fallback;
  const [name,file]=font,localName="Trolls "+name;
  if(!foFontLoads.has(choice)&&typeof FontFace!=="undefined"&&document.fonts){
    foFontLoads.add(choice);
    const face=new FontFace(localName,'url("/familieopgaver/fonts/'+file+'") format("truetype")');
    document.fonts.add(face);
    face.load().catch(()=>{document.fonts.delete(face);foFontLoads.delete(choice);});
  }
  return '"'+localName+'", '+(fallback==="inherit"?"sans-serif":fallback);
};
const foDesign=config=>{
  const c=config||{},opacity=foNumber(c.background_opacity,0,100,100),
    shadowMode=[true,false,"auto"].includes(c.text_shadow)?c.text_shadow:"auto";
  return {
    opacity,cardBackgroundColor:foActionColor(c.card_background_color),shadowMode,shadow:shadowMode===true||(shadowMode==="auto"&&opacity<100),
    strength:foNumber(c.shadow_strength,0,100,75),fontScale:foFontScale(c),
    bodyFont:foFontChoice(c.font_family),headingFont:foFontChoice(c.heading_font_family,true),
    avatarScale:foNumber(c.avatar_scale,.6,1.4,1),iconScale:foNumber(c.icon_scale,.6,1.4,1),
    blur:foNumber(c.background_blur,0,20,0),radius:foNumber(c.corner_radius,-1,40,-1),
    border:c.show_card_border!==false,cardShadow:c.show_card_shadow!==false,
    animations:c.animations!==false,spacing:foNumber(c.task_spacing,0,24,12),
    taskActionColor:foActionColor(c.task_action_color),rewardActionColor:foActionColor(c.reward_action_color),
    actionOpacity:foNumber(c.action_background_opacity,0,100,0),
    actionScale:foNumber(c.action_icon_scale,.6,1.5,foNumber(c.icon_scale,.6,1.4,1)),
    actionShadow:c.action_icon_shadow!==false
  };
};
const foShadowColor=(card,hass)=>{
  // Match the contrast of the current text color (including custom themes).
  const color=typeof getComputedStyle==="function"?getComputedStyle(card).color:"";
  const rgb=color.match(/^rgba?\(\s*([\d.]+)[, ]+\s*([\d.]+)[, ]+\s*([\d.]+)/);
  if(rgb){
    const linear=n=>{n=Number(n)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;};
    return .2126*linear(rgb[1])+.7152*linear(rgb[2])+.0722*linear(rgb[3])>.179?"0,0,0":"255,255,255";
  }
  return hass?.themes?.darkMode===false?"255,255,255":"0,0,0";
};
const foApplyDesign=(host,card,config,hass)=>{
  const d=foDesign(config),theme="var(--paper-font-body1_-_font-family,inherit)",
    body=d.bodyFont==="theme"?theme:foFontStack(d.bodyFont,"var(--paper-font-body1_-_font-family,sans-serif)"),
    heading=d.headingFont==="body"?"inherit":d.headingFont==="theme"?"var(--paper-font-body1_-_font-family,var(--ha-font-family,sans-serif))":foFontStack(d.headingFont,"var(--paper-font-body1_-_font-family,sans-serif)"),
    rgb=d.shadow&&d.strength?foShadowColor(card,hass):"0,0,0",a=d.strength/100;
  const vars={
    "--fo-text-scale":d.fontScale,"--fo-body-font":body,"--fo-heading-font":heading,
    "--fo-background-opacity":d.opacity/100,
    "--fo-card-surface":d.cardBackgroundColor||"var(--fo-surface)",
    "--fo-text-shadow":d.shadow&&a?`0 1px 2px rgba(${rgb},${a}), 0 0 6px rgba(${rgb},${a*.75})`:"none",
    "--fo-avatar-scale":d.avatarScale,"--fo-icon-scale":d.iconScale,
    "--fo-backdrop":d.blur?`blur(${d.blur}px)`:"none",
    "--fo-radius":d.radius<0?"var(--ha-card-border-radius,20px)":d.radius+"px",
    "--fo-border-width":d.border?"var(--ha-card-border-width,1px)":"0px",
    "--fo-card-shadow":d.cardShadow?"var(--ha-card-box-shadow,none)":"none",
    "--fo-task-spacing":d.spacing+"px",
    "--fo-task-action-color":d.taskActionColor||"var(--fo-accent)",
    "--fo-reward-action-color":d.rewardActionColor||"var(--fo-accent)",
    "--fo-action-background-opacity":d.actionOpacity/100,
    "--fo-action-icon-scale":d.actionScale,
    "--fo-task-action-shadow":foActionGlow(d.taskActionColor,d.actionShadow),
    "--fo-reward-action-shadow":foActionGlow(d.rewardActionColor,d.actionShadow),
    "--fo-task-action-label":foActionLabel(d.taskActionColor,d.actionOpacity),
    "--fo-reward-action-label":foActionLabel(d.rewardActionColor,d.actionOpacity)
  };
  foImportant(host,vars);
  // ha-card can paint its own background through its internal shadow DOM.
  // Keep the theme-derived source color on the child-card host, but make
  // ha-card itself transparent so only our backdrop determines opacity.
  foOwnBackground(card,"fo-card-backdrop","var(--fo-card-surface)","var(--fo-background-opacity)");
  foImportant(card,{"--ha-card-background":"transparent"});
  if(d.animations)host.removeAttribute("data-fo-static");else host.setAttribute("data-fo-static","");
};
const foCalendarIds=config=>[...new Set((Array.isArray(config?.calendar_entities)?config.calendar_entities:[])
  .filter(id=>typeof id==="string"&&/^calendar\.[a-z0-9_]+$/.test(id)))];
const foCalendarMode=config=>config?.calendar_mode==="next"?"next":"today";
const foChildConfigs=config=>(Array.isArray(config?.children)?config.children:[]).map(child=>{
  const settings=typeof child==="string"?{child_name:child}:child;
  if(!settings||typeof settings!=="object")return null;
  const inherited={};
  for(const key of ["entry_id",...FO_DESIGN_KEYS,...FO_DISPLAY_KEYS])if(config[key]!==undefined)inherited[key]=config[key];
  return {...inherited,...settings};
}).filter(Boolean);

const foTimeZone=hass=>{
  const tz=hass?.config?.time_zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
  try{new Intl.DateTimeFormat("en",{timeZone:tz});return tz;}catch{return "UTC";}
};
const FO_DATE_FORMATTERS=new Map();
const foDateParts=(timestamp,tz)=>{
  if(!FO_DATE_FORMATTERS.has(tz))FO_DATE_FORMATTERS.set(tz,new Intl.DateTimeFormat("en-GB",{
    timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}));
  return Object.fromEntries(FO_DATE_FORMATTERS.get(tz).formatToParts(new Date(timestamp)).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
};
const foDateKey=(timestamp,tz)=>{const p=foDateParts(timestamp,tz);return p.year+"-"+p.month+"-"+p.day;};
const foAddDays=(day,days)=>new Date(Date.parse(day+"T00:00:00Z")+days*86400000).toISOString().slice(0,10);
// Convert a HA-local date / naive timestamp to an instant, without relying
// on the kiosk's system timezone. Calculate each midnight independently (DST).
const foTimestamp=(value,tz)=>{
  if(typeof value!=="string")return NaN;
  const match=value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if(!match)return Date.parse(value);
  const [,y,m,d,h="0",min="0",sec="0"]=match;
  const utc=Date.UTC(+y,+m-1,+d,+h,+min,+sec);
  let t=utc;
  for(let i=0;i<3;i++){
    const p=foDateParts(t,tz);
    const local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
    if(local===utc)break;
    t+=utc-local;
  }
  return t;
};
const foNormalizeCalendarEvent=(event,tz)=>{
  const rawStart=event?.start?.dateTime??event?.start?.date??event?.start;
  const rawEnd=event?.end?.dateTime??event?.end?.date??event?.end;
  const allDay=typeof rawStart==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(rawStart);
  const start=foTimestamp(rawStart,tz),end=foTimestamp(rawEnd,tz);
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return null;
  const title=String(event.summary||"");
  return {id:JSON.stringify([event.uid||"",event.recurrence_id||"",start,end,title]),title,start,end,allDay};
};
const foCalendarStateKey=state=>{
  const a=state?.attributes||{};
  return [state?.state,a.message,a.start_time,a.end_time,a.all_day];
};
const foStateEvent=(state,tz)=>{
  if(!state||["unavailable","unknown"].includes(state.state))return null;
  const a=state.attributes||{};
  if(!a.start_time||!a.end_time)return null;
  return foNormalizeCalendarEvent({summary:a.message,
    start:a.all_day?String(a.start_time).slice(0,10):a.start_time,
    end:a.all_day?String(a.end_time).slice(0,10):a.end_time},tz);
};
const FO_NEXT_EVENT_GRACE=60*60*1000;
const foSelectCalendarEvents=(events,mode,now,tz)=>{
  const day=foDateKey(now,tz),start=foTimestamp(day,tz),end=foTimestamp(foAddDays(day,1),tz);
  const visible=events.filter(e=>mode==="next"?e.end+FO_NEXT_EVENT_GRACE>now:e.start<end&&e.end>start)
    .sort((a,b)=>a.start-b.start||a.end-b.end||a.title.localeCompare(b.title));
  return mode==="next"?visible.slice(0,1):visible;
};
const foCalendarLabel=(event,mode,tz,language,tr)=>{
  const locale=language==="da"?"da-DK":"en-GB";
  const date=new Intl.DateTimeFormat(locale,{timeZone:tz,weekday:"short",day:"numeric",month:"short",year:"numeric"});
  const time=new Intl.DateTimeFormat(locale,{timeZone:tz,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const prefix=mode==="next"?date.format(event.start)+" · ":"";
  const startDay=foDateKey(event.start,tz),endDay=foDateKey(event.end,tz);
  if(event.allDay)return prefix+tr("Hele dagen");
  if(startDay!==endDay)return (mode==="next"?prefix:date.format(event.start)+" · ")+time.format(event.start)+" – "+date.format(event.end)+" · "+time.format(event.end);
  return prefix+time.format(event.start)+" – "+time.format(event.end);
};
// Fetch only via the signed-in HA user's calendar API, never through the
// trolls-todo server. Share requests from sibling cards on the same connection.
const FO_CALENDAR_CACHE=new WeakMap();
const foGetCalendar=(hass,id,mode,tz,now)=>{
  let cache=FO_CALENDAR_CACHE.get(hass.connection);
  if(!cache){cache=new Map();FO_CALENDAR_CACHE.set(hass.connection,cache);}
  const state=hass.states?.[id],day=foDateKey(now,tz);
  const key=JSON.stringify([id,mode,tz,day,foCalendarStateKey(state)]);
  const cached=cache.get(key);
  if(cached&&now-cached.at<60000)return cached.promise;
  for(const [k,v] of cache)if(now-v.at>=60000)cache.delete(k);
  const query=async(start,end)=>{
    const params=new URLSearchParams({start:new Date(start).toISOString(),end:new Date(end).toISOString()});
    const result=await hass.callApi("GET","calendars/"+encodeURIComponent(id)+"?"+params);
    if(!Array.isArray(result))throw new Error("Invalid calendar response");
    const events=result.map(event=>foNormalizeCalendarEvent(event,tz)).filter(Boolean);
    const counts=new Map();
    return events.map(event=>{const n=counts.get(event.id)||0;counts.set(event.id,n+1);return {...event,id:JSON.stringify([event.id,n])};});
  };
  const promise=(async()=>{
    if(!state||["unavailable","unknown"].includes(state.state))throw new Error("Calendar unavailable");
    if(mode==="today")return query(foTimestamp(day,tz),foTimestamp(foAddDays(day,1),tz));
    // HA may advance its state to the next event as soon as the current
    // event ends. Query the preceding hour even when the state has a
    // future event, so the grace period also survives a page reload.
    const hint=foStateEvent(state,tz);
    const recentStart=now-FO_NEXT_EVENT_GRACE;
    const eligible=events=>events.filter(e=>e.end+FO_NEXT_EVENT_GRACE>now);
    if(hint&&hint.start>now){
      const recent=eligible(await query(recentStart,now+1)).filter(e=>e.start<=now);
      return [...recent,hint];
    }
    // When HA reports an active event or no next-event hint, fetch upcoming
    // events as well. Keep candidates for local time-based switching.
    let start=recentStart;
    for(const days of [30,365]){
      const end=foTimestamp(foAddDays(day,days),tz);
      const events=eligible(await query(start,end));
      if(hint&&hint.end+FO_NEXT_EVENT_GRACE>now&&!events.some(e=>e.start===hint.start&&e.end===hint.end&&e.title===hint.title))events.push(hint);
      if(events.length)return events;
      start=end;
    }
    return [];
  })();
  cache.set(key,{at:now,promise});
  return promise;
};

class FamilieopgaverBaseCard extends HTMLElement {
  connectedCallback(){this._clockHour=foCurrentAppHour();this._clockTimer=setInterval(()=>{const hour=foCurrentAppHour();if(hour!==this._clockHour){this._clockHour=hour;this._render();}},1000);}
  disconnectedCallback(){clearInterval(this._clockTimer);}
  setConfig(config) {
    this.config=config || {};this._data=null;this._error="";this._busy=false;
    this._lastFetch=0;this._fetching=false;this._render();
  }
  set hass(value) {
    this._hass=value;
    if(!this._fetching && (!this._data || Date.now()-this._lastFetch>12000)) this._refresh();
  }
  async _refresh() {
    if(!this._hass || this._fetching)return;
    this._fetching=true;
    let approved=false;
    try {
      const previous=this._data;
      const updated=await this._hass.connection.sendMessagePromise({
        type:"familieopgaver/data",...(this.config.entry_id?{entry_id:this.config.entry_id}:{})
      });
      // Only celebrate a real transition from parent request to approval,
      // not existing historic redemptions on the dashboard's initial load.
      if(previous && updated) {
        const requested=new Set((previous.redemptions?.items||[])
          .filter(x=>x.status==="requested").map(x=>String(x.id)));
        const chosen=(updated.children||[]).find(x=>
          this.config.child_id ? Number(x.id)===Number(this.config.child_id)
          : String(x.name).toLocaleLowerCase("da")===String(this.config.child_name||"").toLocaleLowerCase("da"));
        approved=Boolean(chosen && (updated.redemptions?.items||[]).some(x=>
          requested.has(String(x.id)) && x.status==="pending" &&
          Number(x.child_id)===Number(chosen.id)));
      }
      this._data=updated;
      this._error="";this._lastFetch=Date.now();
    } catch(e) {this._error="Kunne ikke hente data. Kontrollér Familieopgaver-integrationen.";}
    finally {this._fetching=false;this._render();}
    if(approved)this._showCelebration("approved");
  }
  async _action(action,payload) {
    if(this._busy)return;
    let success=false;
    // Both child actions go straight through the API. Parent approval is
    // handled in the separate Familieopgaver application.
    if(action==="redeem") {
      // Create one idempotent approval-request identifier for this press.
      payload.request_id=crypto.randomUUID().replace(/-/g,"");
    }
    this._busy=true;this._render();
    try {
      await this._hass.connection.sendMessagePromise({
        type:"familieopgaver/action", action,...payload,
        ...(this.config.entry_id?{entry_id:this.config.entry_id}:{})
      });
      this._error="";this._lastFetch=0;
      await this._refresh();
      success=true;
    } catch(e) {this._error="Anmodningen kunne ikke sendes til Familieopgaver. Kontrollér API-forbindelsen.";}
    finally {this._busy=false;this._render();}
    if(success)this._showCelebration(action==="complete"?"complete":"requested");
  }
  _showCelebration(kind) {
    const card=this.shadowRoot?.querySelector("ha-card");
    if(!card)return;
    card.querySelectorAll(".celebration-overlay").forEach(x=>x.remove());
    const overlay=foText("div","","celebration-overlay "+kind);
    const stars=foText("div","✦ ✨ ✦","celebration-stars");
    const picture=this._data?.["celebration_"+kind+"_image"];
    if(typeof picture==="string" && picture.startsWith("data:image/webp;base64,")) {
      const image=document.createElement("img");
      image.src=picture;image.alt="";
      image.setAttribute("aria-hidden","true");
      overlay.append(image);
    }
    const label={complete:foTr(this._data,"Godt klaret!"),requested:foTr(this._data,"Ønske sendt!"),approved:foTr(this._data,"Belønning godkendt!")}[kind];
    if(!label)return;
    overlay.append(stars,foText("strong",label));
    overlay.setAttribute("role","status");
    overlay.setAttribute("aria-live","polite");
    card.append(overlay);
    setTimeout(()=>overlay.remove(),2800);
  }
  _shell(heading) {
    if(!this.shadowRoot)this.attachShadow({mode:"open"});
    this.shadowRoot.replaceChildren();
    const st=document.createElement("style");st.textContent=FO_STYLE;this.shadowRoot.append(st);
    const card=document.createElement("ha-card");this.shadowRoot.append(card);
    const top=foText("div","", "top");
    top.append(foText("h2",heading));card.append(top);
    if(this._error)card.append(foText("p",this._error,"error"));
    if(!this._data)card.append(foText("p",foTr(this._data,"Indlæser…"),"note"));
    return {card,top};
  }
  getCardSize(){return 4;}
}

// Update existing nodes only when their displayed value changes.
const foSetText=(el,value)=>{value=String(value??"");if(el.textContent!==value)el.textContent=value;};
const foAttr=(el,key,value)=>{value=String(value);if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
const foImage=(parent,cls,src,prefix,alt="")=>{
  let img=parent.querySelector("img."+cls);
  if(typeof src!=="string"||!src.startsWith(prefix)){img?.remove();return null;}
  if(!img){img=document.createElement("img");img.className=cls;parent.prepend(img);}
  foAttr(img,"src",src);foAttr(img,"alt",alt);
  return img;
};
const foKeyed=(parent,map,items,create,update)=>{
  const keys=new Set(items.map(x=>String(x.id)));
  for(const [key,node] of map)if(!keys.has(key)){node.remove();map.delete(key);}
  items.forEach((item,index)=>{
    const key=String(item.id);
    let node=map.get(key);
    if(!node){node=create(item);map.set(key,node);}
    update(node,item,index);
    if(parent.children[index]!==node)parent.insertBefore(node,parent.children[index]||null);
  });
};
class FamilieopgaverChildCard extends FamilieopgaverBaseCard {
  static getConfigElement(){return foCreateEditor("child");}
  static getStubConfig(){return {type:"custom:familieopgaver-child-card"};}
  setConfig(config){
    const previous=this.config;
    const functional=c=>JSON.stringify(Object.fromEntries(Object.entries(c||{}).filter(([key])=>!FO_DESIGN_KEYS.includes(key))));
    if(previous&&functional(previous)===functional(config)){
      this.config=config||{};this._render();return;
    }
    this._calendarToken=(this._calendarToken||0)+1;this._calendarKey="";this._calendarPending=false;this._calendarResult=null;
    super.setConfig(config);
    this._setCalendarHass(this._hass);
  }
  set hass(value){
    super.hass=value;
    this._setCalendarHass(value);
  }
  _setCalendarHass(hass){
    this._calendarHass=hass;
    if(this.isConnected)this._refreshCalendar();
    if(this._view)foApplyDesign(this,this._view.card,this.config,hass);
  }
  async _refreshCalendar(){
    const hass=this._calendarHass,ids=foCalendarIds(this.config),mode=foCalendarMode(this.config);
    const enabled=ids.length>0&&this.config?.show_calendar!==false;
    if(!enabled||!hass){this._calendarKey="";this._calendarPending=false;this._calendarResult=null;this._renderCalendar();return;}
    const tz=foTimeZone(hass),now=Date.now(),day=foDateKey(now,tz);
    const key=JSON.stringify([ids,mode,tz,day,ids.map(id=>foCalendarStateKey(hass.states?.[id]))]);
    if(this._calendarKey===key&&(this._calendarPending||now-(this._calendarFetched||0)<60000)){
      this._renderCalendar();return;
    }
    const token=this._calendarToken=(this._calendarToken||0)+1;
    if(this._calendarKey!==key&&this._calendarResult?.day!==day)this._calendarResult=null;
    this._calendarKey=key;this._calendarPending=true;this._calendarFetched=now;
    this._renderCalendar();
    const results=await Promise.allSettled(ids.map(id=>foGetCalendar(hass,id,mode,tz,now)));
    if(token!==this._calendarToken||this._calendarKey!==key||!this.isConnected)return;
    this._calendarPending=false;
    const events=results.flatMap((r,i)=>r.status==="fulfilled"?r.value.map(e=>({...e,id:JSON.stringify([ids[i],e.id])})):[]);
    this._calendarResult={events,error:results.some(r=>r.status==="rejected"),mode,day};
    this._renderCalendar();
  }
  _renderCalendar(){
    const v=this._view;if(!v)return;
    const visible=Boolean(this._chosen()&&foCalendarIds(this.config).length&&this.config?.show_calendar!==false);
    if(v.calendar.hidden===visible)v.calendar.hidden=!visible;
    if(!visible)return;
    const mode=foCalendarMode(this.config),hass=this._calendarHass,tz=foTimeZone(hass),
      language=this._data?.language||((hass?.language||"en").startsWith("da")?"da":"en"),
      tr=t=>foTr({language},t),now=Date.now(),day=foDateKey(now,tz);
    const result=this._calendarResult?.mode===mode&&this._calendarResult?.day===day?this._calendarResult:null;
    const events=foSelectCalendarEvents(result?.events||[],mode,now,tz);
    const signature=JSON.stringify([mode,language,tz,events,result?.error,Boolean(result)]);
    if(signature===this._calendarSignature)return;
    this._calendarSignature=signature;
    foSetText(v.calendarTitle,tr(mode==="next"?"Næste begivenhed":"Kalender i dag"));
    foKeyed(v.calendarList,v.calendarRows,events,()=>{
      const row=foText("div","","calendar-row");
      row.append(foText("div","","name"),foText("div","","calendar-time"));return row;
    },(row,event)=>{
      foSetText(row.firstChild,event.title);
      foSetText(row.lastChild,foCalendarLabel(event,mode,tz,language,tr));
    });
    const status=result?.error?tr("Kalenderen kunne ikke hentes."):!result?tr("Kalender indlæses…"):events.length?"":tr(mode==="next"?"Ingen kommende begivenheder fundet.":"Ingen begivenheder i dag.");
    foSetText(v.calendarMessage,status);v.calendarMessage.hidden=!status;
  }
  _chosen(data=this._data){
    return (data?.children||[]).find(x=>this.config?.child_id
      ? Number(x.id)===Number(this.config.child_id)
      : String(x.name).toLocaleLowerCase("da")===String(this.config?.child_name||"").toLocaleLowerCase("da"));
  }
  _model(data=this._data){
    const c=this._chosen(data);
    const rewards=(data?.rewards||[]).filter(r=>r.active&&(r.eligible_child_ids||[]).includes(c?.id));
    const requested=new Set((data?.redemptions?.items||[]).filter(x=>Number(x.child_id)===Number(c?.id)&&x.status==="requested").map(x=>Number(x.reward_id)));
    const order={morning:0,midday:1,evening:2,any:3};
    return {language:data?.language,child:c?{id:c.id,name:c.name,coins:c.coins,avatar_image:c.avatar_image}:null,
      tasks:(c?.tasks||[]).filter(t=>foTaskIsVisible(t,foCurrentAppHour())).sort((a,b)=>(order[a.period]??3)-(order[b.period]??3)).map(t=>({id:t.id,title:t.title,coins:t.coins,comment:t.comment,icon_image:t.icon_image,visible_now:t.visible_now})),
      rewards:rewards.map(r=>({id:r.id,title:r.title,cost:r.cost,icon_image:r.icon_image,requested:requested.has(Number(r.id))})),
      complete:data?.complete_icon_image,redeem:data?.redeem_icon_image,error:this._error,busy:this._busy,loaded:Boolean(data)};
  }
  _initView(){
    if(!this.shadowRoot)this.attachShadow({mode:"open"});
    const st=foText("style",FO_STYLE),card=document.createElement("ha-card");
    this.shadowRoot.append(st,card);
    const top=foText("div","","top"),identity=foText("div","","identity"),name=foText("h2",""),coins=foText("div","","coins");
    identity.append(name);top.append(identity,coins);
    const error=foText("p","","error"),note=foText("p","","note");
    const tasks=foText("section","","tasks-section"),taskTitle=foText("h3",""),list=foText("div","","tasks-list"),empty=foText("p","","note");
    const move=d=>foAnimateScroll(list,Math.max(0,Math.min(list.scrollHeight-list.clientHeight,list.scrollTop+d*Math.max(40,list.clientHeight-36))),this.config?.animations!==false);
    const up=foWoodArrow(true,()=>move(-1)),down=foWoodArrow(false,()=>move(1));
    tasks.append(taskTitle,up,list,down);list.append(empty);
    const arrows=()=>{
      const available=list.clientHeight+(up.hidden?0:up.offsetHeight)+(down.hidden?0:down.offsetHeight);
      const overflow=list.scrollHeight>available+2;
      up.hidden=!overflow||list.scrollTop<=2;down.hidden=!overflow||list.scrollTop+list.clientHeight>=list.scrollHeight-2;
    };
    list.addEventListener("scroll",arrows,{passive:true});
    const rewards=foText("section","","rewards-section"),rewardTitle=foText("h3",""),rewardEmpty=foText("p","","note"),carousel=foText("div","","reward-carousel"),viewport=foText("div","","reward-window"),track=foText("div","","reward-track"),dots=foText("div","","reward-indicators");
    viewport.append(track);carousel.append(viewport);rewards.append(rewardTitle,rewardEmpty,carousel,dots);
    const calendar=foText("section","","calendar-section"),calendarTitle=foText("h3",""),calendarList=foText("div",""),calendarMessage=foText("p","","calendar-message");
    calendar.hidden=true;calendar.append(calendarTitle,calendarList,calendarMessage);
    card.append(top,error,note,calendar,tasks,rewards);
    this._view={card,identity,name,coins,error,note,calendar,calendarTitle,calendarList,calendarMessage,calendarRows:new Map(),tasks,taskTitle,list,empty,arrows,rewards,rewardTitle,rewardEmpty,carousel,viewport,track,dots,taskRows:new Map(),rewardRows:new Map(),dotRows:new Map()};
    this._taskObserver=new ResizeObserver(arrows);this._taskObserver.observe(tasks);
    let start=null;
    viewport.addEventListener("pointerdown",e=>{start={x:e.clientX,y:e.clientY};});
    viewport.addEventListener("pointercancel",()=>{start=null;});
    viewport.addEventListener("pointerup",e=>{
      if(!start)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
      if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.3){
        this._selectReward(this._selectedIndex+(dx<0?1:-1));
        const suppress=event=>{event.preventDefault();event.stopImmediatePropagation();};
        viewport.addEventListener("click",suppress,{capture:true,once:true});
        setTimeout(()=>viewport.removeEventListener("click",suppress,true),350);
      }
    });
  }
  connectedCallback(){super.connectedCallback();if(this._view)this._taskObserver?.observe(this._view.tasks);this._refreshCalendar();this._calendarTimer=setInterval(()=>this._refreshCalendar(),15000);}
  disconnectedCallback(){super.disconnectedCallback();this._taskObserver?.disconnect();clearInterval(this._calendarTimer);this._calendarToken=(this._calendarToken||0)+1;this._calendarPending=false;this._calendarKey="";}
  _selectReward(index){
    const v=this._view,items=this._rewardItems||[];
    this._selectedIndex=Math.max(0,Math.min(items.length-1,index));
    this._selectedRewardId=items[this._selectedIndex]?.id??null;
    const transform="translateX(-"+this._selectedIndex*100+"%)";
    if(v.track.style.transform!==transform)v.track.style.transform=transform;
    foAttr(v.carousel,"aria-label",foTr(this._data,"Belønning ")+(this._selectedIndex+1)+foTr(this._data," af ")+items.length);
    [...v.dots.children].forEach((dot,i)=>{dot.classList.toggle("current",i===this._selectedIndex);foAttr(dot,"aria-current",i===this._selectedIndex);});
    [...v.track.children].forEach((row,i)=>{row.inert=i!==this._selectedIndex;});
  }
  _makeRow(item,reward){
    const row=foText("div","",reward?"item":"item task-item");
    const info=foText("div","","task-info"),heading=foText("div","","task-heading"),entry=foEntryTitle(""),price=foText("span","","task-reward");
    heading.append(entry,price);
    if(reward)row.append(heading);else{info.append(heading);row.append(info);}
    const button=foButton("",()=>{const c=this._chosen();if(c)this._action(reward?"redeem":"complete",reward?{child_id:c.id,reward_id:row._id}:{child_id:c.id,task_id:row._id});});
    button.classList.add(reward?"reward-action":"task-action");
    row.append(button);
    let comment=null;
    if(!reward){
      comment=foButton("",()=>{const key=String(row._id);if(this._expandedComments.has(key))this._expandedComments.delete(key);else this._expandedComments.add(key);this._updateComment(row);});
      comment.className="task-comment";comment.append(foText("span","","comment-text"),foText("span","","comment-chevron"));info.append(comment);
    }
    row._parts={entry,price,button,comment};return row;
  }
  _updateComment(row){
    const el=row._parts.comment;if(!el)return;
    const expanded=this._expandedComments.has(String(row._id));
    el.classList.toggle("expanded",expanded);foAttr(el,"aria-expanded",expanded);foAttr(el,"aria-label",expanded?"Skjul kommentar":"Vis hele kommentaren");
    foSetText(el.lastChild,expanded?"⌃":"⌄");
  }
  _updateRow(row,item,reward,m){
    row._id=item.id;
    const {entry,price,button,comment}=row._parts;
    foSetText(entry.querySelector(".name"),item.title);
    const art=foImage(entry,"entry-art",item.icon_image,"data:image/webp;base64,");if(art)foAttr(art,"aria-hidden","true");
    foSetText(price,"🪙 "+(reward?item.cost:item.coins));
    if(comment){comment.style.display=item.comment&&String(item.comment).trim()?"":"none";foSetText(comment.firstChild,item.comment);this._updateComment(row);}
    const label=foTr(this._data,reward?"Indløs":"Udført")+(reward?" "+item.title:"");
    const image=reward?m.redeem:m.complete;
    const icon=foImage(button,"fo-action-art",image,"data:image/png;base64,");
    if(icon){for(const node of [...button.childNodes])if(node!==icon&&node.className!=="fo-action-backdrop")node.remove();foAttr(icon,"aria-hidden","true");}
    else foSetText(button,foTr(this._data,reward?"Indløs":"Udført"));
    button.classList.toggle("action-icon-button",Boolean(icon));
    foPaintAction(button,reward,icon);
    foAttr(button,"aria-label",label);foAttr(button,"title",label);
    button.disabled=Boolean(m.busy||(reward&&(m.child.coins<item.cost||item.requested)));
    button.style.display=reward||item.visible_now?"":"none";
  }
  _render(){
    if(!this._view)this._initView();
    foApplyDesign(this,this._view.card,this.config,this._calendarHass||this._hass);
    const m=this._model(),signature=JSON.stringify([m,this.config?.font_scale,this.config?.show_avatar,this.config?.show_coins,this.config?.show_tasks,this.config?.show_rewards]);
    this._renderCalendar();
    if(signature===this._viewSignature)return;
    this._viewSignature=signature;
    const v=this._view,c=m.child;
    this._expandedComments??=new Set();
    foSetText(v.error,m.error);v.error.hidden=!m.error;
    foSetText(v.note,!m.loaded?foTr(this._data,"Indlæser…"):foTr(this._data,"Barnet blev ikke fundet. Vælg et barn i kortets redigering."));
    v.note.hidden=Boolean(c);v.tasks.style.display=c&&this.config?.show_tasks!==false?"":"none";v.rewards.style.display=c&&this.config?.show_rewards!==false?"":"none";v.coins.hidden=!c||this.config?.show_coins===false;
    foSetText(v.name,c?.name||this.config?.child_name||"Barn");
    const showAvatar=this.config?.show_avatar!==false;
    const avatar=foImage(v.identity,"avatar",showAvatar?c?.avatar_image:null,"data:image/webp;base64,",c?c.name+"s avatar":"");
    let fallback=v.identity.querySelector(".avatar-fallback");
    if(c&&showAvatar&&!avatar){if(!fallback){fallback=foText("div","","avatar avatar-fallback");v.identity.prepend(fallback);foAttr(fallback,"aria-hidden","true");}foSetText(fallback,c.name.slice(0,1).toUpperCase());}
    else fallback?.remove();
    if(!c)return;
    foSetText(v.coins,"🪙 "+c.coins);
    foSetText(v.taskTitle,foTr(this._data,"Dagens opgaver"));foSetText(v.empty,foTr(this._data,"Ingen opgaver i dag."));
    // Keep the empty message outside the keyed rows so it never shifts their indices.
    if(m.tasks.length && v.empty.parentNode)v.empty.remove();
    const scroll=v.list.scrollTop;
    foKeyed(v.list,v.taskRows,m.tasks,t=>this._makeRow(t,false),(row,t)=>this._updateRow(row,t,false,m));
    if(!m.tasks.length && !v.empty.parentNode)v.list.append(v.empty);
    if(v.list.scrollTop!==scroll)v.list.scrollTop=scroll;
    requestAnimationFrame(v.arrows);
    foSetText(v.rewardTitle,foTr(this._data,"Indløs belønninger"));foSetText(v.rewardEmpty,foTr(this._data,"Ingen belønninger tilgængelige."));
    v.rewardEmpty.hidden=Boolean(m.rewards.length);v.carousel.hidden=!m.rewards.length;v.dots.style.display=m.rewards.length>1?"":"none";
    this._rewardItems=m.rewards;
    foKeyed(v.track,v.rewardRows,m.rewards,t=>this._makeRow(t,true),(row,t)=>this._updateRow(row,t,true,m));
    foKeyed(v.dots,v.dotRows,m.rewards,t=>{const dot=foButton("",()=>this._selectReward(this._rewardItems.findIndex(x=>String(x.id)===String(dot._id))));dot.className="reward-dot";return dot;},(dot,t)=>{dot._id=t.id;foAttr(dot,"aria-label","Vis "+t.title);});
    this._selectReward(Math.max(0,m.rewards.findIndex(x=>String(x.id)===String(this._selectedRewardId))));
  }
}



/* One full-width responsive card owns the four child panels and reuses a
   single backend fetch. The inner cards keep their independent action UI. */
class FamilieopgaverFamilyCard extends HTMLElement {
  static getConfigElement(){return foCreateEditor("family");}
  static getStubConfig(){return {type:"custom:familieopgaver-family-card",children:[]};}
  connectedCallback(){this._pollTimer=setInterval(()=>this._refresh(),15000);if(this._hass)this._refresh();}
  disconnectedCallback(){clearInterval(this._pollTimer);}
  setConfig(config) {
    if(this._children && JSON.stringify(this.config)===JSON.stringify(config||{}))return;
    const children=foChildConfigs(config);
    const functional=c=>JSON.stringify(Object.fromEntries(Object.entries(c||{}).filter(([key])=>!FO_DESIGN_KEYS.includes(key)&&key!=="children")));
    if(this._children&&functional(this.config)===functional(config)&&children.length===this._children.length&&
      children.every((child,i)=>functional(child)===functional(this._children[i].config))){
      this.config=config||{};
      children.forEach((child,i)=>this._children[i].setConfig(child));
      return;
    }
    this.config=config || {};
    this._generation=(this._generation||0)+1;this._data=null;this._loading=false;this._lastFetch=0;
    this._children=[];
    this._build();
    if(this._hass)this._refresh();
  }
  _build() {
    if(!this.shadowRoot)this.attachShadow({mode:"open"});
    this.shadowRoot.replaceChildren();
    const st=document.createElement("style");
    st.textContent=`
      :host{display:block;width:100%;min-width:0;box-sizing:border-box}
      .family-grid{
        box-sizing:border-box;
        display:grid;
        grid-template-columns:repeat(var(--fo-cols,4),minmax(0,1fr));
        align-items:stretch;
        gap:clamp(10px,1.1vw,22px);
        width:100%;
        height:calc(100dvh - 16px);
        grid-template-rows:repeat(var(--fo-rows,1),minmax(0,1fr));
        overflow:hidden;
        padding:clamp(6px,0.7vw,12px);
      }
      .family-grid>familieopgaver-child-card{min-width:0;min-height:0;height:100%}
      @media(max-width:1450px){
        .family-grid{grid-template-columns:repeat(var(--fo-mid-cols,2),minmax(0,1fr));grid-template-rows:repeat(var(--fo-mid-rows,2),minmax(0,1fr))}
      }
      @media(max-width:680px){
        .family-grid{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-auto-rows:minmax(450px,auto);height:auto;overflow:visible;padding:4px;gap:8px}
      }
    `;
    this.shadowRoot.append(st);
    const grid=document.createElement("div");grid.className="family-grid";this.shadowRoot.append(grid);
    const children=foChildConfigs(this.config);
    const cols=Math.max(1,Math.min(4,children.length)),midCols=Math.min(2,cols);
    grid.style.setProperty("--fo-cols",cols);grid.style.setProperty("--fo-rows",Math.max(1,Math.ceil(children.length/cols)));
    grid.style.setProperty("--fo-mid-cols",midCols);grid.style.setProperty("--fo-mid-rows",Math.max(1,Math.ceil(children.length/midCols)));
    if(!children.length){const empty=foText("ha-card",foTr({language:this._hass?.language?.startsWith("da")?"da":"en"},"Vælg mindst ét barn."));empty.style.padding="16px";grid.append(empty);}
    for(const config of children) {
      const card=document.createElement("familieopgaver-child-card");
      card.setConfig(config);card._setCalendarHass(this._hass);
      grid.append(card);this._children.push(card);
    }
  }
  set hass(value) {
    this._hass=value;
    for(const child of this._children||[])child._setCalendarHass(value);
    if(!this._loading && (!this._data || Date.now()-this._lastFetch>10000))this._refresh();
  }
  async _refresh() {
    if(!this._hass || this._loading)return;
    this._loading=true;
    const generation=this._generation;
    try {
      const data=await this._hass.connection.sendMessagePromise({
        type:"familieopgaver/data",...(this.config.entry_id?{entry_id:this.config.entry_id}:{})
      });
      if(generation!==this._generation)return;
      this._data=data;this._lastFetch=Date.now();
      for(const child of this._children) {
        child._hass=this._hass;
        child._data=data;
        child._lastFetch=this._lastFetch;
        child._error="";
        child._render();
      }
    } catch(e) {
      if(generation!==this._generation)return;
      for(const child of this._children){
        child._error="Kunne ikke hente data fra Familieopgaver.";
        child._render();
      }
    } finally {if(generation===this._generation)this._loading=false;}
  }
  getCardSize(){return 6;}
}


/* Native controls avoid depending on private HA frontend component internals.
   The standard custom-card editor contract is setConfig, hass, config-changed. */
const FO_EDITOR_DA={
  "Child":"Barn","Children":"Børn","Choose child":"Vælg barn","Child name":"Barnets navn",
  "Add child":"Tilføj barn","Remove child":"Fjern barn","Move up":"Flyt op","Move down":"Flyt ned",
  "Calendars":"Kalendere","Add calendar":"Tilføj kalender","Remove":"Fjern","Calendar display":"Kalendervisning",
  "Today":"I dag","Next event":"Næste begivenhed","Text size":"Tekststørrelse","Avatar":"Avatar",
  "Coins":"Coins","Tasks":"Opgaver","Rewards":"Belønninger","Show calendar":"Vis kalender",
  "Loading children…":"Indlæser børn…","Unable to load children. Enter a name, or retry.":"Kunne ikke hente børn. Indtast et navn, eller prøv igen.",
  "Retry":"Prøv igen","No calendars available":"Ingen kalendere tilgængelige","Select a child":"Vælg et barn",
  "Select calendar":"Vælg kalender","Use name instead":"Angiv navn i stedet","Default text size":"Standardtekststørrelse",
  "No children selected":"Ingen børn valgt","Child not configured":"Barn ikke valgt",
  "Appearance":"Udseende","Default appearance":"Fælles udseende","Individual appearance":"Individuelt udseende",
  "Use family defaults":"Brug familiens standarder","Reset appearance":"Nulstil udseende",
  "Background opacity":"Baggrundens opacity","Card background color":"Kortets baggrundsfarve","Use selected color":"Brug den valgte farve","Text shadow":"Tekstskygge","Shadow strength":"Skyggestyrke",
  "Auto (transparent cards)":"Auto (gennemsigtige kort)","On":"Til","Off":"Fra","Home Assistant theme":"Home Assistant-tema",
  "Font":"Skrifttype","Heading font":"Overskriftsskrift","Same as body text":"Som brødteksten","Avatar size":"Avatarstørrelse",
  "Icon size":"Ikonstørrelse","Background blur":"Baggrundssløring","Corner radius":"Runde hjørner",
  "Card border":"Kortkant","Card shadow":"Kortskygge","Animations":"Animationer","Task spacing":"Afstand mellem opgaver",
  "Make the bed":"Red sengen","Today's tasks":"Dagens opgaver",
  "Troll action buttons":"Troldeknapper","Task button color":"Opgaveknappens farve","Reward button color":"Belønningsknappens farve",
  "Button background opacity":"Knappens baggrundsopacitet","Action troll size":"Troldeknappernes størrelse",
  "Troll depth shadow":"Troldens dybdeskygge","Use theme color":"Brug temafarve",
  "0% is fully transparent; 100% is fully opaque. Custom colors override the theme.":"0 % er helt gennemsigtig; 100 % er helt dækkende. Valgte farver tilsidesætter temaet.",
  "A selected color always appears as a glow around the troll, even with no background or depth shadow.":"En valgt farve vises altid som et skær omkring trolden, selv uden baggrund eller dybdeskygge.",
  "Changes here override the family appearance for this child.":"Ændringer her tilsidesætter familiens udseende for dette barn."
};
class FamilieopgaverCardEditor extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this._members=[];}
  _tr(text){return (this._hass?.language||this._hass?.locale?.language||"en").startsWith("da")?(FO_EDITOR_DA[text]||text):text;}
  setConfig(config){
    const changed=JSON.stringify(this._config)!==JSON.stringify(config);
    this._config=JSON.parse(JSON.stringify(config||{}));
    if(!this._config.type&&this._cardKind)this._config.type="custom:familieopgaver-"+this._cardKind+"-card";
    if(changed)this._draw();
    this._loadMembers();
  }
  set hass(hass){
    const previous=this._editorHassKey;
    this._hass=hass;
    this._editorHassKey=JSON.stringify([hass?.language,hass?.locale?.language,this._calendarOptions()]);
    if(previous!==this._editorHassKey)this._draw();
    this._loadMembers();
  }
  _calendarOptions(){
    return Object.entries(this._hass?.states||{}).filter(([id])=>/^calendar\./.test(id))
      .map(([id,state])=>[id,String(state?.attributes?.friendly_name||id)])
      .sort((a,b)=>a[1].localeCompare(b[1]));
  }
  async _loadMembers(force=false){
    if(!this._hass?.connection||!this._config||!this.isConnected)return;
    const entry=this._config.entry_id||"";
    if(!force&&(this._memberEntry===entry&&(this._memberLoading||this._memberLoaded||this._memberError)))return;
    const generation=this._memberGeneration=(this._memberGeneration||0)+1;
    if(this._memberEntry!==entry)this._members=[];
    this._memberEntry=entry;this._memberLoading=true;this._memberError=false;this._memberLoaded=false;
    this._draw();
    try{
      const data=await this._hass.connection.sendMessagePromise({type:"familieopgaver/data",...(entry?{entry_id:entry}:{})});
      if(generation!==this._memberGeneration)return;
      this._members=(data?.children||[]).map(x=>({id:x.id,name:x.name}));this._memberLoaded=true;
    }catch{if(generation!==this._memberGeneration)return;this._memberError=true;this._members=[];}
    finally{if(generation===this._memberGeneration){this._memberLoading=false;this._draw();}}
  }
  connectedCallback(){this._draw();this._loadMembers();}
  _emit(config,draw=true){
    config=JSON.parse(JSON.stringify(config));
    this._config=config;
    if(draw)this._draw();
    this.dispatchEvent(new CustomEvent("config-changed",{detail:{config},bubbles:true,composed:true}));
  }
  _family(){return this._cardKind ? this._cardKind==="family" : this._config?.type==="custom:familieopgaver-family-card";}
  _rows(){
    return (Array.isArray(this._config?.children)?this._config.children:[]).map(item=>
      typeof item==="string"?{child_name:item}:{...(item&&typeof item==="object"?item:{})});
  }
  _setChild(index,settings,draw=true){
    if(!this._family()){this._emit({...this._config,...settings},draw);return;}
    const rows=this._rows();rows[index]=settings;this._emit({...this._config,children:rows},draw);
  }
  _label(text,control){
    const label=foText("label","","field");label.append(foText("span",this._tr(text)),control);return label;
  }
  _select(options,value,change){
    const select=document.createElement("select");
    for(const [id,title] of options){const option=foText("option",title);option.value=String(id);select.append(option);}
    select.value=String(value??"");
    select.addEventListener("change",()=>change(select.value));return select;
  }
  _range(label,value,min,max,step,format,change){
    const input=document.createElement("input"),out=foText("span",format(value));
    input.type="range";input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(value);
    input.addEventListener("input",()=>foSetText(out,format(Number(input.value))));
    input.addEventListener("change",()=>change(Number(input.value)));
    const row=foText("div","","range");row.append(input,out);return this._label(label,row);
  }
  _actionColor(label,value,example,change){
    const input=document.createElement("input");input.type="color";input.value=value||example;
    input.setAttribute("aria-label",this._tr(label));
    input.addEventListener("change",()=>change(foActionColor(input.value)));
    const row=foText("div","","color-picker");
    row.append(input);
    if(!value)row.append(foButton(this._tr("Use selected color"),()=>change(foActionColor(input.value))));
    else row.append(foButton(this._tr("Use theme color"),()=>change("")));
    return this._label(label,row);
  }
  _design(settings,update,key,label,reset,individual=false){
    const panel=foText("details","","appearance"),summary=foText("summary",this._tr(label));
    panel.open=this._appearanceOpen?.[key]??!individual;
    panel.addEventListener("toggle",()=>{if(panel.isConnected)(this._appearanceOpen??={})[key]=panel.open;});
    panel.append(summary);
    const fields=foText("div","","appearance-fields"),d=foDesign(settings);
    if(individual)fields.append(foText("p",this._tr("Changes here override the family appearance for this child."),"message"));
    const fontChoices=[["theme",this._tr("Home Assistant theme")],...Object.entries(FO_FONT_FILES).map(([id,[name]])=>[id,name])];
    fields.append(
      this._label("Font",this._select(fontChoices,d.bodyFont,v=>update({font_family:v}))),
      this._label("Heading font",this._select([["body",this._tr("Same as body text")],...fontChoices],d.headingFont,v=>update({heading_font_family:v})))
    );
    const preview=foText("div","","font-preview"),head=foText("strong",this._tr("Today's tasks")),body=foText("span",this._tr("Make the bed")+" · Æ Ø Å");
    preview.style.fontFamily=foFontStack(d.bodyFont,"inherit");
    head.style.fontFamily=d.headingFont==="body"?"inherit":foFontStack(d.headingFont,"inherit");
    preview.append(head,body);fields.append(preview);
    const percent=x=>Math.round(x)+"%",px=x=>x+" px";
    const range=(label,v,min,max,step,format,change)=>fields.append(this._range(label,v,min,max,step,format,change));
    range("Text size",Math.round(d.fontScale*100),70,150,5,percent,v=>update({font_scale:v/100}));
    fields.append(this._actionColor("Card background color",d.cardBackgroundColor,"#26313c",v=>update({card_background_color:v})));
    range("Background opacity",d.opacity,0,100,5,percent,v=>update({background_opacity:v}));
    fields.append(foText("p",this._tr("0% is fully transparent; 100% is fully opaque. Custom colors override the theme."),"message"));
    fields.append(this._label("Text shadow",this._select([["auto",this._tr("Auto (transparent cards)")],["true",this._tr("On")],["false",this._tr("Off")]],String(d.shadowMode),v=>update({text_shadow:v==="auto"?"auto":v==="true"}))));
    range("Shadow strength",d.strength,0,100,5,percent,v=>update({shadow_strength:v}));
    range("Avatar size",Math.round(d.avatarScale*100),60,140,5,percent,v=>update({avatar_scale:v/100}));
    range("Icon size",Math.round(d.iconScale*100),60,140,5,percent,v=>update({icon_scale:v/100}));
    range("Background blur",d.blur,0,20,1,px,v=>update({background_blur:v}));
    range("Corner radius",d.radius,-1,40,1,v=>v<0?this._tr("Home Assistant theme"):px(v),v=>update({corner_radius:v}));
    range("Task spacing",d.spacing,0,24,1,px,v=>update({task_spacing:v}));
    const toggles=foText("div","","toggles");
    for(const [key,label,value] of [["show_card_border","Card border",d.border],["show_card_shadow","Card shadow",d.cardShadow],["animations","Animations",d.animations]]){
      const input=document.createElement("input");input.type="checkbox";input.checked=value;
      input.addEventListener("change",()=>update({[key]:input.checked}));
      const toggle=foText("label","","toggle");toggle.append(input,foText("span",this._tr(label)));toggles.append(toggle);
    }
    fields.append(toggles,foText("strong",this._tr("Troll action buttons")));
    fields.append(
      this._actionColor("Task button color",d.taskActionColor,"#4caf50",v=>update({task_action_color:v})),
      this._actionColor("Reward button color",d.rewardActionColor,"#e8ae42",v=>update({reward_action_color:v}))
    );
    range("Button background opacity",d.actionOpacity,0,100,5,percent,v=>update({action_background_opacity:v}));
    range("Action troll size",Math.round(d.actionScale*100),60,150,5,percent,v=>update({action_icon_scale:v/100}));
    const shadow=document.createElement("input");shadow.type="checkbox";shadow.checked=d.actionShadow;
    shadow.addEventListener("change",()=>update({action_icon_shadow:shadow.checked}));
    const toggle=foText("label","","toggle");toggle.append(shadow,foText("span",this._tr("Troll depth shadow")));
    fields.append(toggle,foText("p",this._tr("A selected color always appears as a glow around the troll, even with no background or depth shadow."),"message"),
      foButton(this._tr(individual?"Use family defaults":"Reset appearance"),reset));
    panel.append(fields);return panel;
  }
  _child(settings,index){
    const box=foText("fieldset","","child"),legend=foText("legend",this._tr("Child")+(this._family()?" "+(index+1):""));
    box.append(legend);
    const update=(patch,draw=true)=>this._setChild(index,{...settings,...patch},draw);
    const current=this._members.find(x=>settings.child_id?Number(x.id)===Number(settings.child_id):
      String(x.name).toLowerCase()===String(settings.child_name||"").toLowerCase());
    const selected=current?String(current.id):settings.child_id?"missing-id:"+settings.child_id:settings.child_name?"name":"";
    const choices=[["",this._tr("Select a child")],...this._members.map(x=>[String(x.id),x.name])];
    if(selected.startsWith("missing-id:"))choices.push([selected,"ID "+settings.child_id]);
    choices.push(["name",this._tr("Use name instead")]);
    box.append(this._label("Choose child",this._select(choices,selected,value=>{
      const member=this._members.find(x=>String(x.id)===value);
      if(member)update({child_id:member.id,child_name:member.name});
      else if(value==="name")update({child_id:undefined,child_name:""});
      else if(value==="")update({child_id:undefined,child_name:""});
    })));
    if(selected==="name"||!current){
      const input=document.createElement("input");input.type="text";input.value=settings.child_name||"";
      input.addEventListener("change",()=>update({child_id:undefined,child_name:input.value.trim()}));
      box.append(this._label("Child name",input));
    }
    const ids=foCalendarIds(settings),calendarOptions=this._calendarOptions();
    const calendarBox=foText("div","","calendar-controls");calendarBox.append(foText("strong",this._tr("Calendars")));
    for(const id of ids){
      const line=foText("div","","calendar-choice");
      line.append(foText("span",calendarOptions.find(x=>x[0]===id)?.[1]||id),foButton(this._tr("Remove"),()=>update({calendar_entities:ids.filter(x=>x!==id)})));
      calendarBox.append(line);
    }
    const available=calendarOptions.filter(x=>!ids.includes(x[0]));
    const picker=this._select([["",this._tr(available.length?"Select calendar":"No calendars available")],...available],"",id=>{
      if(id)update({calendar_entities:[...ids,id]});
    });
    picker.disabled=!available.length;calendarBox.append(this._label("Add calendar",picker));
    calendarBox.append(this._label("Calendar display",this._select([["today",this._tr("Today")],["next",this._tr("Next event")]],foCalendarMode(settings),mode=>update({calendar_mode:mode}))));
    box.append(calendarBox);
    const toggles=foText("div","","toggles"),labels=["Avatar","Coins","Tasks","Rewards","Show calendar"];
    FO_DISPLAY_KEYS.forEach((key,i)=>{
      const input=document.createElement("input");input.type="checkbox";
      input.checked=(settings[key]??(this._family()?this._config[key]:undefined))!==false;
      input.addEventListener("change",()=>update({[key]:input.checked}));
      const label=foText("label","","toggle");label.append(input,foText("span",this._tr(labels[i])));toggles.append(label);
    });
    box.append(toggles);
    const family=this._family(),effective=family?{...this._config,...settings}:settings,
      reset=()=>update(Object.fromEntries(FO_DESIGN_KEYS.map(key=>[key,undefined])));
    box.append(this._design(effective,update,"child-"+index,family?"Individual appearance":"Appearance",reset,family));
    if(this._family()){
      const actions=foText("div","","editor-actions"),move=direction=>{
        const rows=this._rows(),target=index+direction;
        if(target<0||target>=rows.length)return;
        [rows[index],rows[target]]=[rows[target],rows[index]];this._emit({...this._config,children:rows});
      };
      actions.append(foButton(this._tr("Move up"),()=>move(-1),index===0),
        foButton(this._tr("Move down"),()=>move(1),index===this._rows().length-1),
        foButton(this._tr("Remove child"),()=>this._emit({...this._config,children:this._rows().filter((_,i)=>i!==index)})));
      box.append(actions);
    }
    return box;
  }
  _draw(){
    if(!this._config)return;
    const style=foText("style",`
      :host{display:block;color:var(--primary-text-color);font-family:inherit}
      .editor{display:grid;gap:14px}
      fieldset{margin:0;padding:14px;min-width:0;border:1px solid var(--divider-color);border-radius:8px;display:grid;gap:12px}
      legend{font-weight:600;padding:0 6px}
      .field{display:grid;gap:5px;font-size:14px;min-width:0}
      select,input[type=text]{box-sizing:border-box;width:100%;padding:10px;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:5px}
      .calendar-controls{display:grid;gap:8px}
      .calendar-choice,.range,.color-picker{display:flex;align-items:center;gap:10px;justify-content:space-between}
      .color-picker input[type=color]{height:40px;width:64px;padding:2px;cursor:pointer;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:5px}
      .calendar-choice span{overflow-wrap:anywhere;min-width:0}
      .toggles{display:flex;flex-wrap:wrap;gap:12px}
      .toggle{display:flex;align-items:center;gap:5px;cursor:pointer}
      input[type=checkbox],input[type=range]{accent-color:var(--primary-color)}
      input[type=range]{flex:1;min-width:0}
      button{color:var(--primary-color);background:transparent;border:1px solid var(--divider-color);border-radius:6px;padding:8px 12px;font:inherit;cursor:pointer}
      button:disabled{opacity:.45;cursor:default}
      .editor-actions{display:flex;flex-wrap:wrap;gap:6px}
      .message{color:var(--secondary-text-color);margin:0}
      details.appearance{border:1px solid var(--divider-color);border-radius:8px;padding:12px;min-width:0}
      .appearance summary{font-weight:600;cursor:pointer}
      .appearance-fields{display:grid;gap:12px;padding-top:12px}
      .font-preview{display:grid;gap:4px;padding:12px;border-radius:8px;background:var(--secondary-background-color);font-size:16px}
      .font-preview strong{font-size:22px}
    `);
    const editor=foText("div","","editor");
    if(this._memberLoading)editor.append(foText("p",this._tr("Loading children…"),"message"));
    if(this._memberError){const msg=foText("div","","editor-actions");msg.append(foText("span",this._tr("Unable to load children. Enter a name, or retry.")),foButton(this._tr("Retry"),()=>this._loadMembers(true)));editor.append(msg);}
    if(this._family()){
      editor.append(this._design(this._config,patch=>this._emit({...this._config,...patch}),"family","Default appearance",
        ()=>this._emit({...this._config,...Object.fromEntries(FO_DESIGN_KEYS.map(key=>[key,undefined]))})));
      const rows=this._rows();
      if(!rows.length)editor.append(foText("p",this._tr("No children selected"),"message"));
      rows.forEach((settings,index)=>editor.append(this._child(settings,index)));
      editor.append(foButton(this._tr("Add child"),()=>this._emit({...this._config,children:[...this._rows(),{child_name:""}]})));
    }else editor.append(this._child(this._config,0));
    this.shadowRoot.replaceChildren(style,editor);
  }
}
if(!customElements.get("familieopgaver-card-editor"))
  customElements.define("familieopgaver-card-editor",FamilieopgaverCardEditor);

// Register the editor BEFORE the public cards. HA may upgrade an already
// connected custom card immediately when its element is defined.
function foCreateEditor(kind){
  const editor=document.createElement("familieopgaver-card-editor");
  editor._cardKind=kind;
  return editor;
}
if(!customElements.get("familieopgaver-child-card"))
  customElements.define("familieopgaver-child-card",FamilieopgaverChildCard);
if(!customElements.get("familieopgaver-family-card"))
  customElements.define("familieopgaver-family-card",FamilieopgaverFamilyCard);

const FO_CARD_VERSION="1.9.2";
console.info("Trolls TODO dashboard "+FO_CARD_VERSION);
const FO_CARD_DOCS="https://github.com/Holmehave/trolls-todo/blob/main/docs/home-assistant-dashboard.md";
window.customCards=window.customCards||[];
for(const card of [
  {type:"familieopgaver-family-card",name:"trolls-todo – full screen",preview:true,documentationURL:FO_CARD_DOCS,description:"Responsive family dashboard with optional calendars."},
  {type:"familieopgaver-child-card",name:"trolls-todo – child",preview:true,documentationURL:FO_CARD_DOCS,description:"Child avatar, chores, rewards and optional calendar. Parent approval stays in the app."}
]){
  const index=window.customCards.findIndex(existing=>existing.type===card.type);
  if(index===-1)window.customCards.push(card);
  else window.customCards[index]=card;
}

