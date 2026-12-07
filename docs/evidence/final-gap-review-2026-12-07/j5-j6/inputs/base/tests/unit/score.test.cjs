const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');function rules(){const c=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'../../src/rules.js'),'utf8'),c);return c;}
test('AC1 distinct press adds exactly two from seven',()=>assert.equal(rules().awardScore(7,true),9));
test('AC2 idle frame preserves seven',()=>assert.equal(rules().awardScore(7,false),7));
test('AC3 two separated presses award four from zero',()=>{const c=rules();let s=0;for(const pressed of [false,true,false,false,true,false])s=c.awardScore(s,pressed);assert.equal(s,4);});
