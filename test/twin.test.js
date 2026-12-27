const {test}=require("node:test"),assert=require("node:assert/strict"),{simulate,benchmark,scenarios}=require("../src/twin.js");
test("deterministic seeded output",()=>assert.deepEqual(simulate({seed:8}),simulate({seed:8})));
test("energy balance closes for modeled motor",()=>{for(const scenario of scenarios){const m=simulate({scenario}).metrics;assert.ok(Math.abs(m.watts-m.shaftWatts-m.lossWatts)<1e-8)}});
test("healthy load increases current",()=>assert.ok(simulate({load:.85}).metrics.current>simulate({load:.2}).metrics.current));
test("spectral signatures distinguish modeled faults",()=>{for(const scenario of ["imbalance","bearing"]){assert.equal(simulate({scenario}).diagnosis.label,scenario)}});
test("supply fault takes precedence",()=>assert.equal(simulate({scenario:"undervoltage"}).diagnosis.label,"undervoltage"));
test("validates load and scenario",()=>{assert.throws(()=>simulate({load:2}));assert.throws(()=>simulate({scenario:"other"}))});
test("benchmark confusion matrix conserves samples",()=>{const b=benchmark(10);assert.equal(b.count,50);assert.equal(Object.values(b.matrix).flatMap(Object.values).reduce((a,b)=>a+b),50)});
