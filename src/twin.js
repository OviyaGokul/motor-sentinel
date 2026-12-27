(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.Sentinel=api})(globalThis,function(){
"use strict";
const FS=512,N=512, scenarios=["healthy","imbalance","bearing","overload","undervoltage"];
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
function simulate({scenario="healthy",load=.45,seed=42}={}){
 if(!scenarios.includes(scenario)) throw Error("Unknown scenario");
 if(!Number.isFinite(load)||load<.15||load>.9)throw Error("Load must be 0.15–0.90");
 const random=rng(seed), R=.8,K=.075,B=.0005,ambient=24;
 const voltage=scenario==="undervoltage"?18:24;
 const torque=.14+load*.42+(scenario==="overload"?.64:0);
 const omega=Math.max(0,(K*voltage/R-torque)/(K*K/R+B));
 const current=(voltage-K*omega)/R;
 const rpm=omega*60/(2*Math.PI),rot=rpm/60;
 const temperature=ambient+2.3*current*current*R;
 const vibration=Array.from({length:N},(_,i)=>{
  const t=i/FS, noise=(random()-.5)*.12;
  return noise+(.10+(scenario==="imbalance"?.75:0))*Math.sin(2*Math.PI*rot*t)+.045*Math.sin(4*Math.PI*rot*t)+
   (scenario==="bearing"?.64:0)*Math.sin(2*Math.PI*120*t);
 });
 const spectrum=Array.from({length:N/2},(_,k)=>{let a=0,b=0;for(let i=0;i<N;i++){let w=.5-.5*Math.cos(2*Math.PI*i/(N-1)),p=2*Math.PI*k*i/N;a+=w*vibration[i]*Math.cos(p);b-=w*vibration[i]*Math.sin(p)}return 4*Math.hypot(a,b)/(N-1)});
 const band=(f,w)=>Math.max(...spectrum.slice(Math.max(0,Math.round(f-w)),Math.min(spectrum.length,Math.round(f+w)+1)));
 const rms=Math.sqrt(vibration.reduce((a,x)=>a+x*x,0)/N);
 const metrics={voltage,current,rpm,temperature,watts:voltage*current,shaftWatts:torque*omega,lossWatts:current*current*R+B*omega*omega,rms,rotationPeak:band(rot,2),bearingPeak:band(120,2)};
 const diagnosis=classify(metrics);
 return {scenario,load,seed,metrics,vibration,spectrum,diagnosis};
}
function classify(m){
 const reasons=[];let label="healthy";
 if(m.voltage<21){label="undervoltage";reasons.push("Supply is below 21 V.")}
 else if(m.current>10){label="overload";reasons.push("Motor current exceeds 10 A.")}
 else if(m.bearingPeak>.30){label="bearing";reasons.push("Elevated 120 Hz spectral component.")}
 else if(m.rotationPeak>.35){label="imbalance";reasons.push("Elevated vibration at shaft rotational frequency.")}
 else reasons.push("All modeled indicators within thresholds.");
 return {label,severity:label==="healthy"?"normal":label==="imbalance"||label==="bearing"?"warning":"critical",reasons};
}
function benchmark(count=20){
 const matrix=Object.fromEntries(scenarios.map(a=>[a,Object.fromEntries(scenarios.map(b=>[b,0]))]));let correct=0;
 for(const scenario of scenarios)for(let i=0;i<count;i++){const result=simulate({scenario,load:.15+.75*i/Math.max(1,count-1),seed:i+100});matrix[scenario][result.diagnosis.label]++;correct+=Number(scenario===result.diagnosis.label)}
 return {count:count*scenarios.length,correct,accuracy:correct/(count*scenarios.length),matrix};
}
return {simulate,classify,benchmark,scenarios,FS,N};
});
