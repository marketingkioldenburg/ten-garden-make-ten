const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

function fixture(saved, blocked = false) {
  const elements = new Map();
  let reloaded = false;
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      id, innerHTML:'', textContent:'', hidden:false, attributes:id==='btn-mute'?{'aria-pressed':'false'}:{}, events:{},
      classList:{toggle(){}}, appendChild(){}, querySelectorAll(){return [];},
      setAttribute(key,value){this.attributes[key]=value;},
      addEventListener(name,callback){this.events[name]=callback;},
    });
    return elements.get(id);
  }
  const context = vm.createContext({console,window:{},setTimeout(){},
    location:{reload(){reloaded=true;}},
    localStorage:{getItem:()=>JSON.stringify(saved),setItem(){},removeItem(){if(blocked)throw Error('storage blocked');}},
    document:{getElementById:element,querySelectorAll:()=>[],createElement:()=>element(Symbol())},
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/model.js'),'utf8'),context);
  const source=fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8')
    .replace(/\}\)\(\);\s*$/, 'globalThis.testState=state;})();');
  vm.runInContext(source,context);
  return {state:context.testState,element,reloaded:()=>reloaded};
}
const checks = [
 ['invalid screen returns to start',()=>assert.equal(fixture({screen:'missing'}).state.screen,'start')],
 ['oversized story index recovers',()=>assert.equal(fixture({screen:'stories',storyIndex:999}).state.storyIndex,0)],
 ['negative story index recovers',()=>assert.equal(fixture({screen:'stories',storyIndex:-1}).state.storyIndex,0)],
 ['resumed subtraction starts with the original quantity',()=>assert.equal(fixture({screen:'stories',storyIndex:2}).state.storyCount,9)],
 ['restored sound matches accessibility state',()=>assert.equal(fixture({sound:true}).element('btn-mute').attributes['aria-pressed'],'true')],
 ['invalid saved completion values are not rendered as markup',()=>assert.equal(fixture({screen:'done',completed:{build:'<b>invalid</b>'}}).element('done-summary').innerHTML.includes('<b>invalid</b>'),false)],
 ['reset still reloads when storage is unavailable',()=>{const f=fixture({},true);f.element('btn-reset-all').events.click();assert.equal(f.reloaded(),true);}],
];
let failures=0;
for(const [name,check] of checks){try{check();console.log('PASS '+name);}catch(e){failures++;console.log('FAIL '+name+': '+e.message);}}
process.exitCode=failures?1:0;
