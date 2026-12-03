(() => {
  const sections=[...document.querySelectorAll('.education[data-station]')];
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const landing=78;
  let frameId=0;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const states=sections.map(section=>{
    const stage=section.querySelector('.education-axis');
    const svg=stage.querySelector('svg');
    const actor=svg.querySelector('.education-actor');
    return {section,stage,svg,actor,line:svg.querySelector('.education-waterline'),width:1440,shift:0,
      title:section.querySelector('.chapter-title-row'),
      station:Number(section.getAttribute('data-station')),next:Number(section.getAttribute('data-next-station')),
      kind:section.getAttribute('data-axis-kind'),actorWidth:Number(actor.getAttribute('width')),actorHeight:Number(actor.getAttribute('height'))};
  });
  function level(state,x){
    const t=x/state.width;
    const anchors=[[0,110],[.05,107],[.13,111],[.22,115],[.34,108],[.45,113],[.59,109],[.73,114],[.86,107],[1,111]];
    for(let i=1;i<anchors.length;i++)if(t<=anchors[i][0]){
      const [ax,ay]=anchors[i-1],[bx,by]=anchors[i],u=clamp((t-ax)/(bx-ax),0,1);
      return ay+(by-ay)*u*u*(3-2*u)+.1*Math.sin(x*.18)*Math.sin(Math.PI*u);
    }
    return 111;
  }
  function ribbon(state,start,end,water){
    const upper=[],lower=[];
    for(let x=start;x<end;x+=2){
      const half=(1.08+.1*Math.sin(x*.037))/2;
      upper.push(`${x.toFixed(2)} ${(water(x)-half).toFixed(2)}`);
      lower.push(`${x.toFixed(2)} ${(water(x)+half).toFixed(2)}`);
    }
    upper.push(`${end.toFixed(2)} ${(water(end)-.54).toFixed(2)}`);
    lower.push(`${end.toFixed(2)} ${(water(end)+.54).toFixed(2)}`);
    return `M ${upper.join(' L ')} L ${lower.reverse().join(' L ')} Z`;
  }
  function drawLine(state,center){
    const water=x=>level(state,x);
    if(state.kind!=='bridge'){
      state.line.setAttribute('d',ribbon(state,0,state.width,water));return;
    }
    const half=state.actorWidth*.466, left=center-half,right=center+half,base=water(center);
    const joined=x=>{
      if(x>=left-12 && x<=left)return water(x)+(base-water(x))*(x-left+12)/12;
      if(x>=right && x<=right+12)return base+(water(x)-base)*(x-right)/12;
      return water(x);
    };
    state.line.setAttribute('d',ribbon(state,0,left,joined)+' '+ribbon(state,right,state.width,joined));
  }
  function paint(){
    frameId=0;if(document.hidden)return;
    const entryStart=Math.min(260,window.innerHeight*.3);
    // Read all positions first. Remove our prior entry translation to recover
    // the section-local sticky position, including its natural release at end.
    const geometry=states.map((state,index)=>{
      const rect=state.section.getBoundingClientRect();
      const axisTop=state.stage.getBoundingClientRect().top-state.shift;
      const entry=clamp((entryStart-rect.top)/Math.max(1,entryStart-landing),0,1);
      const content=state.section.querySelector('.education-content');
      const textNodes=[...(content.querySelectorAll?.('h2,h3,h4,p,dt,dd,.project-cue,.slogan-curve') || [])];
      const visibleNodes=textNodes.filter(node=>{
        if(!node.getClientRects().length)return false;
        const detail=node.closest('details');
        const summary=node.closest('summary');
        if(detail && (detail.open ? summary : !summary))return false;
        return true;
      });
      const copyBottom=visibleNodes.length ? Math.max(...visibleNodes.map(node=>{
        const bottom=node.getBoundingClientRect().bottom;
        const panel=node.closest('.project-detail');
        return panel ? Math.min(bottom,panel.getBoundingClientRect().bottom) : bottom;
      })) : content.getBoundingClientRect().bottom;
      const contentBottom=copyBottom-rect.top;
      // Keep the final line inside its section before the closing block.
      const resting=rect.top>landing
        ? window.innerHeight-186+Math.max(0,rect.top-(landing+120))
        : window.innerHeight-186+Math.min(0,copyBottom);
      const desiredTop=index===states.length-1 ? Math.min(resting,rect.bottom-182) : resting;
      return {rect,axisTop,entry,contentBottom,desiredTop};
    });
    // Let the outgoing line finish exiting before revealing the next one.
    const active=geometry.findIndex(({rect,desiredTop,entry})=>entry>0 && rect.bottom>landing && desiredTop+110>=landing);
    states.forEach((state,index)=>{
      const {rect,axisTop,contentBottom,desiredTop}=geometry[index];
      const distance=index+1<states.length ? geometry[index+1].rect.top-rect.top : rect.height-window.innerHeight+landing;
      let progress=preference.matches ? 0 : clamp((landing-rect.top)/Math.max(1,distance),0,1);
      if(state.kind==='boat' && !preference.matches){
        // Let all copy leave before a quiet, full-screen midpoint passage.
        // Only afterwards does the boat finish travelling and release upwards.
        const travelled=landing-rect.top;
        const quietStart=Math.max(1,contentBottom+landing+24);
        const quietEnd=distance-window.innerHeight+landing-40;
        if(quietEnd>quietStart){
          progress=travelled<quietStart ? .5*clamp(travelled/quietStart,0,1)
            : travelled<=quietEnd ? .5
            : .5+.5*clamp((travelled-quietEnd)/Math.max(1,distance-quietEnd),0,1);
        }
      }
      const edge=state.actorWidth/2+16;
      const start=clamp(state.width*state.station,edge,state.width-edge);
      const end=clamp(state.width*state.next,edge,state.width-edge);
      const x=start+(end-start)*progress, y=level(state,x);
      const slope=(level(state,Math.min(state.width,x+2))-level(state,Math.max(0,x-2)))/4;
      const tilt=preference.matches || state.kind==='bridge' ? 0 : clamp(Math.atan(slope)*180/Math.PI,-3,3);
      state.actor.setAttribute('x',(x-state.actorWidth/2).toFixed(2));
      state.actor.setAttribute('y',(y-state.actorHeight+4).toFixed(2));
      state.actor.setAttribute('transform',`rotate(${tilt.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})`);
      if(state.kind==='bridge')drawLine(state,x);
      // Reading pins the line vertically. Release starts only once the last
      // visible copy leaves the viewport, then follows scrolling one-to-one.
      state.shift=desiredTop-axisTop;
      state.stage.style.transform=`translateY(${state.shift.toFixed(2)}px)`;
      // A: a released line must clear the next chapter's title instead of cutting
      // through it. Measure against the drawn waterline (band top + ~118) and
      // dissolve over 90px, so the axis stays opaque for the whole read.
      const nextTitle=index+1<states.length ? states[index+1].title : null;
      const clear=(nextTitle ? nextTitle.getBoundingClientRect().top : Infinity)-(axisTop+state.shift+118);
      const fade=clamp(clear/90,0,1);
      state.stage.style.opacity=fade.toFixed(3);
      state.stage.style.visibility=index===active && fade>.02 ? 'visible' : 'hidden';
    });
    const visibleIndex=states.findIndex(state=>state.stage.style.visibility==='visible');
    document.dispatchEvent(new CustomEvent('chapter-axis-change', {detail:{
      index:visibleIndex,
      opacity:visibleIndex<0 ? 0 : Number(states[visibleIndex].stage.style.opacity) * (
        visibleIndex===states.length-1
          ? clamp(1-Math.max(0,(window.innerHeight-186)-geometry[visibleIndex].desiredTop)/120,0,1)
          : 1
      )
    }}));
  }
  function schedule(){if(!frameId && !document.hidden)frameId=requestAnimationFrame(paint);}
  function resize(){
    states.forEach(state=>{
      const width=state.stage.clientWidth || state.stage.getBoundingClientRect().width;
      if(!width)return;
      state.width=width;state.svg.setAttribute('viewBox',`0 0 ${width} 150`);
      drawLine(state,width*state.station);
    });
    schedule();
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && frameId){cancelAnimationFrame(frameId);frameId=0;}else schedule();
  });
  preference.addEventListener('change',schedule);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(resize);
    states.forEach(state=>{observer.observe(state.section);observer.observe(state.stage);});
  }
  resize();
})();
