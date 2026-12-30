/* HA Calendar Hub - Lovelace card renderer. No third-party runtime dependencies. */
const CARD_CSS = `
:host{display:block;min-width:0;max-width:100%;color:var(--primary-text-color,#e5e9f2);font-family:var(--paper-font-body1_-_font-family,Roboto,Arial,sans-serif)}
*{box-sizing:border-box}ha-card{display:block;min-width:0;width:100%;position:relative;overflow:hidden;padding:15px 14px 14px;border-radius:var(--hub-radius,16px);background:var(--ha-card-background,var(--card-background-color,#202630));color:var(--primary-text-color,#e5e9f2);box-shadow:var(--ha-card-box-shadow,0 2px 6px rgba(0,0,0,.12))}
ha-card.transparent{background:transparent;box-shadow:none;border:0}ha-card.gradient{background:radial-gradient(circle at 0% 0%,rgba(24,178,180,.14),transparent 42%),radial-gradient(circle at 100% 100%,rgba(105,96,226,.11),transparent 36%),var(--ha-card-background,var(--card-background-color,#202630))}
ha-card.tiles-transparent{--hub-tile-bg:transparent;--hub-inner-bg:transparent}
ha-card.tiles-subtle{--hub-tile-bg:rgba(145,160,180,.075);--hub-inner-bg:rgba(145,160,180,.05)}
ha-card.tiles-theme{--hub-tile-bg:var(--secondary-background-color,rgba(118,132,153,.08));--hub-inner-bg:var(--card-background-color,rgba(130,150,180,.1))}
.header,.section-head,.status,.event-line,.waste-info,.timeline-head{display:flex;align-items:center}.header{justify-content:space-between;margin-bottom:12px;gap:8px}.header h2{margin:0;font-size:19px;font-weight:650;line-height:1.28}.muted{color:var(--secondary-text-color,#9ba5b6)}.hint{font-size:11px}.section-head{justify-content:space-between;gap:12px;margin:12px 0 9px}.section-head strong{font-size:14px}.section-title{display:inline-flex;align-items:center;gap:6px}.section-title ha-icon{--mdc-icon-size:19px}.divider{height:1px;background:var(--divider-color,rgba(150,160,175,.22));margin:12px 0}.status{gap:10px;min-height:51px;border-radius:12px;background:rgba(60,175,111,.09);padding:10px;border:1px solid rgba(60,175,111,.20);margin-bottom:10px}.status ha-icon{color:#55c483;--mdc-icon-size:28px}.status b{display:block;font-size:13px;font-weight:600}.status .hint{display:block;margin-top:3px}.status.has-today{background:var(--hub-tile-bg,transparent);border-color:var(--divider-color,rgba(150,160,175,.22))}.status.has-today ha-icon{color:var(--primary-color,#53a1eb)}
.agenda{display:flex;flex-direction:column;gap:6px}.event-line{gap:9px;min-height:53px;padding:5px 7px 5px 4px;position:relative;background:var(--hub-tile-bg,transparent);border:1px solid var(--divider-color,rgba(150,160,175,.20));border-radius:11px}.event-date{min-width:51px;flex-shrink:0;border-radius:8px;background:var(--hub-inner-bg,transparent);padding:5px 2px;text-align:center;border:1px solid var(--divider-color,rgba(130,150,180,.13))}.event-date .weekday{font-size:10px;font-weight:700;line-height:1.1}.event-date .number{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.2}.event-symbol{width:26px;display:grid;place-items:center;flex-shrink:0;color:var(--event-color);}.event-symbol ha-icon{--mdc-icon-size:23px}.event-body{min-width:0;flex:1}.event-name{font-weight:600;font-size:13px;overflow-wrap:anywhere;line-height:1.25}.event-meta{font-size:11px;margin-top:4px;color:var(--secondary-text-color,#9ba5b6)}.event-accent{position:absolute;right:0;top:8px;bottom:8px;border-radius:3px;width:3px;background:var(--event-color)}.empty{padding:10px 0;font-size:13px;color:var(--secondary-text-color,#9ba5b6)}.load{font-size:11px;color:var(--secondary-text-color,#9ba5b6);margin:7px 0}.warning{font-size:11px;color:var(--warning-color,#efbd5d);margin:8px 0}.warning ha-icon{--mdc-icon-size:14px}
.waste-row{display:flex;gap:9px;overflow-x:auto;overflow-y:hidden;padding:2px 1px 8px;scrollbar-width:none;-ms-overflow-style:none;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;touch-action:pan-x pan-y}
.waste-row::-webkit-scrollbar{display:none;width:0;height:0}.waste-tile{min-width:138px;flex:1 0 138px;max-width:225px;padding:10px 7px 11px;background:var(--hub-tile-bg,transparent);border:1px solid var(--divider-color,rgba(150,160,175,.18));border-radius:13px;scroll-snap-align:start;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px}.waste-pic{height:calc(var(--img-size,90px) + 4px);width:100%;display:flex;align-items:center;justify-content:center;position:relative}.waste-pic img{max-height:var(--img-size,90px);max-width:100%;object-fit:contain;display:block}.waste-pic ha-icon{--mdc-icon-size:46px;color:var(--waste-color,#a0a9b5)}.waste-tile.only-image{justify-content:center}.waste-tile .waste-name{font-size:12px;font-weight:650;min-height:16px;line-height:1.15}.waste-when{font-size:12px;font-weight:750;color:var(--primary-text-color,#e5e9f2);background:var(--hub-inner-bg,transparent);border:1px solid var(--divider-color,rgba(150,160,175,.12));border-radius:20px;padding:4px 8px;margin-top:5px;line-height:1.12}.waste-date{font-size:10px;color:var(--secondary-text-color,#9ba5b6);margin-top:4px}.waste-tile.first{border-color:var(--primary-color,#61b3ff)}
.timeline{display:flex;gap:5px;overflow-x:auto;overflow-y:hidden;padding:2px 1px 8px;scrollbar-width:none;-ms-overflow-style:none;scroll-snap-type:x proximity;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
.timeline::-webkit-scrollbar{display:none;width:0;height:0}.timeline.dragging{cursor:grabbing;scroll-snap-type:none}.day{color:inherit;min-width:72px;width:72px;height:72px;flex-shrink:0;touch-action:pan-x pan-y;border:1px solid var(--divider-color,rgba(150,160,175,.2));background:var(--hub-tile-bg,transparent);border-radius:10px;cursor:pointer;display:flex;align-items:center;flex-direction:column;gap:3px;scroll-snap-align:start;padding:5px 2px 3px;position:relative}.day .day-week{font-size:10px;font-weight:600;color:var(--secondary-text-color,#9ba5b6)}.day .day-num{font-size:17px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}.day-icons{display:flex;gap:1px;height:20px;align-items:center;justify-content:center}.day-icons ha-icon{--mdc-icon-size:17px;color:var(--day-icon-color)}.day .extra{font-size:9px;color:var(--secondary-text-color,#9ba5b6)}.day.today{border-color:#5cc58a;box-shadow:inset 0 0 0 1px rgba(65,180,120,.5)}.day.selected{background:rgba(70,150,230,.16);border-color:var(--primary-color,#5e9df4);box-shadow:inset 0 0 0 1px var(--primary-color,#5e9df4)}.day:focus-visible{outline:2px solid var(--primary-color,#5e9df4);outline-offset:2px}.timeline-head button{border:0;background:transparent;color:var(--primary-color,#70b5ff);font:inherit;font-size:11px;cursor:pointer}.footer{font-size:10px;color:var(--secondary-text-color,#9ba5b6);opacity:.7;text-align:right;margin-top:5px}
ha-card.compact{padding:10px}.compact .event-line{min-height:43px}.compact .event-date{min-width:45px}.compact .waste-tile{min-width:114px;flex-basis:114px}.compact .day{height:64px;min-width:64px;width:64px}
@media (max-width:420px){ha-card{padding:11px 9px}.header h2{font-size:17px}.waste-tile{min-width:122px;flex-basis:122px}.event-line{gap:6px}.event-name{font-size:12px}.event-meta{font-size:10px}.day{min-width:65px;width:65px;height:65px}}
`;
class HaCalendarHubCard extends HTMLElement {
  static getStubConfig(hass) {
    const entities=Object.keys(hass?.states||{}).filter(x=>x.startsWith('calendar.'));
    return { type:'custom:ha-calendar-hub-card', calendars: entities.slice(0,5).map(x=>({entity:x,enabled:true,agenda:true,timeline:true,scan_waste:true})), };
  }
  static getConfigElement() { return document.createElement('ha-calendar-hub-card-editor'); }
  constructor(){
    super(); this.attachShadow({mode:'open'}); this._config=normalizeConfig({});
    this._hass=null; this._events=[]; this._errors=[]; this._lastLoad=0;
    this._loading=false; this._queued=false; this._selectedDate=''; this._timer=null;
    this._eventSource=''; this._lastCalendarState='';
    this._dragInfo=null; this._suppressClicksUntil=0;
    this.shadowRoot.addEventListener('click',event=>{
      if(Date.now()<this._suppressClicksUntil){event.preventDefault();event.stopPropagation();return;}
      const target=event.target.closest('button[data-day]');
      if(target){const key=target.dataset.day;this._selectedDate=this._selectedDate===key?'':key;this._render();}
      if(event.target.closest('button[data-reset]')){this._selectedDate='';this._render();}
    },true);
  }
  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid Calendar Hub configuration');
    const oldKey=this._eventSource;
    this._config=normalizeConfig(config);
    this._eventSource=JSON.stringify({cal:this._config.calendars,types:this._config.waste_types,range:Math.max(this._config.agenda_days,this._config.timeline_days,this._config.waste_days)});
    if(oldKey && oldKey!==this._eventSource) { this._lastLoad=0; if(this._loading)this._queued=true; }
    this._selectedDate=''; this._startTimer();this._render();this._requestEvents();
  }
  set hass(value) {
    if(!value)return;
    this._hass=value;
    const previousRelevant=this._lastCalendarState;
    const relevant=this._config.calendars.filter(x=>x.enabled!==false).map(x=>`${x.entity}:${value.states?.[x.entity]?.last_updated || ''}`).join('|');
    if(relevant!==this._lastCalendarState){this._lastCalendarState=relevant; if(Date.now()-this._lastLoad>20000)this._lastLoad=0;}
    if(!this._lastLoad || relevant!==previousRelevant) this._render();
    this._requestEvents();
  }
  get hass(){return this._hass;}
  connectedCallback(){this._startTimer();this._render();this._requestEvents();}
  disconnectedCallback(){if(this._timer)clearInterval(this._timer);this._timer=null;}
  getCardSize(){return (this._config.show_agenda?Math.min(this._config.max_events,5)+2:0)+(this._config.show_waste?4:0)+(this._config.show_timeline?3:0)+1;}
  _startTimer(){
    if(!this.isConnected)return;
    if(this._timer)clearInterval(this._timer);
    const seconds=this._config.refresh_seconds||60;
    this._timer=setInterval(()=>{this._render();this._requestEvents(true);},seconds*1000);
  }
  async _requestEvents(force=false){
    if(!this._hass || !this._config.calendars.some(x=>x.enabled!==false))return;
    if(this._loading){if(force)this._queued=true;return;}
    if(!force && Date.now()-this._lastLoad < this._config.refresh_seconds*1000)return;
    this._loading=true; this._render();
    const marker=this._eventSource;
    try{
      const now=new Date(),start=midnight(now);
      const days=Math.max(this._config.agenda_days,this._config.timeline_days,this._config.waste_days);
      const result=await fetchCalendarEvents(this._hass,this._config,start,addDays(start,days+1));
      if(marker===this._eventSource){this._events=result.events;this._errors=result.errors;this._lastLoad=Date.now();}
    }catch(error){this._errors=[String(error?.message||error)];this._lastLoad=Date.now();}
    finally{this._loading=false;this._render();if(this._queued){this._queued=false;this._requestEvents(true);}}
  }
  _eventLine(event,now,locale){
    const date=event.start<now && event.end>now?now:event.start;
    const weekday=new Intl.DateTimeFormat(locale,{weekday:'short'}).format(date).replace('.','');
    const when=event.allDay?(locale.startsWith('de')?'Ganztägig':'All day'):new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit'}).format(event.start);
    const icon=getCalendarIcon(event), color=getCalendarColor(event);
    return `<div class="event-line" style="--event-color:${color}"><div class="event-date"><div class="weekday">${esc(weekday)}</div><div class="number">${esc(new Intl.DateTimeFormat(locale,{day:'2-digit',month:'2-digit'}).format(date))}</div></div><div class="event-symbol"><ha-icon icon="${esc(icon)}"></ha-icon></div><div class="event-body"><div class="event-name">${esc(event.title)}</div><div class="event-meta">${esc(when)}${event.location?' · '+esc(event.location):''}</div></div><span class="event-accent"></span></div>`;
  }
  _renderAgenda(now,locale){
    if(!this._config.show_agenda)return '';
    const selected=this._selectedDate;
    const allAgenda=getAgendaEvents(this._events,this._config,now,selected);
    const todayHas=this._events.some(e=>e.calendar?.agenda!==false && (e.kind!=='waste'||this._config.waste_show_in_agenda) && matchesEventDay(e,now));
    const statusMsg=todayHas?(locale.startsWith('de')?'Heute stehen Termine an':'Events scheduled for today'):(locale.startsWith('de')?'Heute stehen keine Termine an':'No events scheduled today');
    const statusIcon=todayHas?'mdi:calendar-clock':'mdi:calendar-check-outline';
    const status=this._config.show_today_status && (!this._loading || this._lastLoad)?`<div class="status ${todayHas?'has-today':''}"><ha-icon icon="${statusIcon}"></ha-icon><div><b>${statusMsg}</b><span class="muted hint">${esc(new Intl.DateTimeFormat(locale,{weekday:'long',day:'2-digit',month:'long'}).format(now))}</span></div></div>`:'';
    const automaticTitle=selected?(locale.startsWith('de')?'Termine am ausgewählten Tag':'Selected day'):(locale.startsWith('de')?'Anstehende Termine':'Upcoming events');
    const titleText=String(this._config.agenda_title||'').trim()||automaticTitle;
    const title=this._config.show_agenda_title?`<strong class="section-title"><ha-icon icon="mdi:calendar-text-outline"></ha-icon>${esc(titleText)}</strong>`:'';
    // The reset action must remain accessible even if all section headings are hidden.
    const reset=selected?'<button type="button" data-reset style="border:0;background:transparent;color:var(--primary-color,#61a8eb);font-size:11px;cursor:pointer">'+(locale.startsWith('de')?'Alle anzeigen':'Show all')+'</button>':'';
    const section=title||reset?`<div class="section-head">${title}${reset}</div>`:'';
    const entries=allAgenda.length?allAgenda.map(e=>this._eventLine(e,now,locale)).join(''):`<div class="empty">${selected?(locale.startsWith('de')?'An diesem Tag stehen keine Termine an.':'No events on this day.'):(locale.startsWith('de')?'Keine anstehenden Termine im gewählten Zeitraum.':'No upcoming events in the selected range.')}</div>`;
    return `${status}${section}<div class="agenda">${entries}</div>`;
  }
  _wasteTile(event,now,locale,i){
    const type=event.wasteType;
    const image=resolveWasteImage(type);
    const fallback=getBuiltinFallback(type);
    const icon=esc(type.icon||'mdi:trash-can-outline');
    const picture=image?`<img alt="${esc(type.label)}" src="${esc(image)}" data-fallback="${esc(image===fallback?'':fallback)}" data-icon="${esc(type.icon||'mdi:trash-can-outline')}" loading="lazy">`:`<ha-icon icon="${icon}"></ha-icon>`;
    const dayText=new Intl.DateTimeFormat(locale,{weekday:'short',day:'2-digit',month:'2-digit'}).format(event.start);
    const conf=this._config;
    const imageHtml=conf.waste_show_image?`<div class="waste-pic">${picture}</div>`:'';
    const nameHtml=conf.waste_show_label?`<div class="waste-name">${esc(type.label||event.title)}</div>`:'';
    const countdownHtml=conf.waste_show_countdown?`<div class="waste-when">${esc(formatDaysUntil(event.start,now,locale))}</div>`:'';
    const dateHtml=conf.waste_show_date?`<div class="waste-date">${esc(dayText)}</div>`:'';
    const details=[type.label||event.title,formatDaysUntil(event.start,now,locale),dayText].join(', ');
    const onlyImage=conf.waste_show_image&&!conf.waste_show_label&&!conf.waste_show_countdown&&!conf.waste_show_date;
    return `<div class="waste-tile ${i===0?'first':''} ${onlyImage?'only-image':''}" role="group" aria-label="${esc(details)}" style="--waste-color:${safeColor(type.color)}">${imageHtml}${nameHtml}${countdownHtml}${dateHtml}</div>`;
  }
  _renderWaste(now,locale){
    if(!this._config.show_waste)return '';
    const rows=nextWasteEvents(this._events,this._config,now);
    const title=String(this._config.waste_title||'').trim()||(locale.startsWith('de')?'Müllabfuhr':'Waste collection');
    const heading=this._config.show_waste_title?`<div class="section-head"><strong class="section-title"><ha-icon icon="mdi:recycle"></ha-icon>${esc(title)}</strong></div>`:'';
    return `<div class="divider"></div>${heading}${rows.length?`<div class="waste-row">${rows.map((event,i)=>this._wasteTile(event,now,locale,i)).join('')}</div>`:`<div class="empty">${locale.startsWith('de')?'Keine Abholung im Suchzeitraum gefunden.':'No pickup found within the search range.'}</div>`}`;
  }
  _renderTimeline(now,locale){
    if(!this._config.show_timeline)return '';
    const start=midnight(now);
    const days=Array.from({length:this._config.timeline_days},(_,i)=>addDays(start,i));
    const items=days.map(day=>{
      const key=localDateKey(day), isToday=key===localDateKey(now);
      const events=this._events.filter(e=>e.calendar?.timeline!==false&&matchesEventDay(e,day));
      const distinct=[]; const seen=new Set();
      for(const ev of events){const ic=getCalendarIcon(ev)+getCalendarColor(ev);if(!seen.has(ic)){seen.add(ic);distinct.push(ev);}}
      const icons=distinct.slice(0,2).map(e=>`<ha-icon icon="${esc(getCalendarIcon(e))}" style="--day-icon-color:${getCalendarColor(e)}" title="${esc(e.title)}"></ha-icon>`).join('');
      const extra=distinct.length>2?`<span class="extra">+${distinct.length-2}</span>`:'';
      const label=new Intl.DateTimeFormat(locale,{weekday:'short',day:'2-digit',month:'long'}).format(day);
      return `<button type="button" class="day ${isToday?'today':''} ${this._selectedDate===key?'selected':''}" data-day="${key}" aria-label="${esc(label)}, ${events.length} ${locale.startsWith('de')?'Termine':'events'}" title="${esc(label)}"><span class="day-week">${esc(new Intl.DateTimeFormat(locale,{weekday:'short'}).format(day).replace('.',''))}</span><span class="day-num">${esc(new Intl.DateTimeFormat(locale,{day:'2-digit'}).format(day))}</span><span class="day-icons">${icons||'<span class="extra">–</span>'}${extra}</span></button>`;
    });
    const title=String(this._config.timeline_title||'').trim()||(locale.startsWith('de')?'Kalenderübersicht':'Calendar timeline');
    const heading=this._config.show_timeline_title?`<div class="section-head timeline-head"><strong class="section-title"><ha-icon icon="mdi:calendar-range"></ha-icon>${esc(title)}</strong></div>`:'';
    return `<div class="divider"></div>${heading}<div class="timeline" tabindex="0" role="region" aria-label="${locale.startsWith('de')?'Kalendertage horizontal wischen oder mit der Maus ziehen':'Swipe calendar days or drag with the mouse'}">${items.join('')}</div>`;
  }
  _wireTimelineGestures(){
    const timeline=this.shadowRoot.querySelector('.timeline');
    if(!timeline)return;
    timeline.addEventListener('pointerdown',event=>{
      if(event.pointerType==='touch'||event.button!==0)return; // Let native touch swipe work.
      this._dragInfo={pointerId:event.pointerId,startX:event.clientX,initial:timeline.scrollLeft,moved:false};
    });
    timeline.addEventListener('pointermove',event=>{
      const drag=this._dragInfo;
      if(!drag||drag.pointerId!==event.pointerId)return;
      const dx=event.clientX-drag.startX;
      if(!drag.moved && Math.abs(dx)<6)return; // A tap must still select the day.
      if(!drag.moved){
        drag.moved=true;
        timeline.classList.add('dragging');
        try{timeline.setPointerCapture(event.pointerId);}catch(_){}
      }
      timeline.scrollLeft=drag.initial-dx;
      event.preventDefault();
    });
    const finish=(event)=>{
      const drag=this._dragInfo;
      if(!drag||drag.pointerId!==event.pointerId)return;
      if(drag.moved)this._suppressClicksUntil=Date.now()+350;
      this._dragInfo=null;
      timeline.classList.remove('dragging');
      try{if(timeline.hasPointerCapture(event.pointerId))timeline.releasePointerCapture(event.pointerId);}catch(_){}
    };
    timeline.addEventListener('pointerup',finish);
    timeline.addEventListener('pointercancel',finish);
    // Never let a finger swipe accidentally activate the day below it.
    let touchX=null;
    timeline.addEventListener('touchstart',e=>{touchX=e.touches[0]?.clientX??null;},{passive:true});
    timeline.addEventListener('touchmove',e=>{
      if(touchX!==null && e.touches[0] && Math.abs(e.touches[0].clientX-touchX)>10)
        this._suppressClicksUntil=Date.now()+350;
    },{passive:true});
    timeline.addEventListener('touchend',()=>{touchX=null;},{passive:true});
  }
  _wireImageFallbacks(){
    for (const img of this.shadowRoot.querySelectorAll('.waste-pic img')) {
      img.addEventListener('error',()=>{
        const fallback=img.dataset.fallback;
        if(fallback && img.src!==fallback){img.dataset.fallback='';img.src=fallback;return;}
        const icon=document.createElement('ha-icon');icon.setAttribute('icon',img.dataset.icon||'mdi:trash-can-outline');img.replaceWith(icon);
      },{once:false});
    }
  }
  _render(){
    if(!this.shadowRoot)return;
    const now=new Date();const locale=localeFromHass(this._hass);
    const c=this._config;
    const calendarSelected=c.calendars.some(x=>x.enabled!==false);
    const waitMsg= !calendarSelected?(locale.startsWith('de')?'Bitte im grafischen Editor einen Kalender hinzufügen.':'Please add a calendar in the visual editor.'):this._loading&&!this._lastLoad?(locale.startsWith('de')?'Lade Kalenderereignisse …':'Loading calendar events …'):'';
    // 100% preserves alpha.2 sizes, including custom legacy image_size values.
    const effectiveImageSize=Math.round(c.image_size*c.waste_image_scale/100);
    const header=c.show_title&&String(c.title||'').trim()?`<div class="header"><h2>${esc(c.title)}</h2></div>`:'';
    const version=c.show_version?`<div class="footer">HA Calendar Hub · ${VERSION}</div>`:'';
    const html=`<style>${CARD_CSS}</style><ha-card class="${esc(c.background)} tiles-${esc(c.surface_style)} ${c.compact?'compact':''}" style="--hub-radius:${c.radius}px;--img-size:${effectiveImageSize}px">${header}${waitMsg?`<div class="load">${esc(waitMsg)}</div>`:''}${this._renderAgenda(now,locale)}${this._renderWaste(now,locale)}${this._renderTimeline(now,locale)}${this._errors.length?`<div class="warning"><ha-icon icon="mdi:alert-outline"></ha-icon> ${esc(this._errors.length)} ${esc(locale.startsWith('de')?'Kalender konnten nicht geladen werden':'calendars could not be loaded')}. <span title="${esc(this._errors.join('\n'))}">${esc(this._errors[0])}</span></div>`:''}${version}</ha-card>`;
    // Rendering must not jump the horizontal strips back to day one.
    const timelineOffset=this.shadowRoot.querySelector('.timeline')?.scrollLeft || 0;
    const wasteOffset=this.shadowRoot.querySelector('.waste-row')?.scrollLeft || 0;
    this.shadowRoot.innerHTML=html;
    const timeline=this.shadowRoot.querySelector('.timeline');
    if(timeline)timeline.scrollLeft=timelineOffset;
    const waste=this.shadowRoot.querySelector('.waste-row');
    if(waste)waste.scrollLeft=wasteOffset;
    this._wireImageFallbacks();
    this._wireTimelineGestures();
  }
}
