"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const script = fs.readFileSync(require.resolve("../scripts/brand-html.js"), "utf8");
const body = script.slice(script.indexOf('(function () {\n  var key = "dragonFistQuality"'), script.lastIndexOf("</script>"));
function setup(search, saved) {
  const location = {search, pathname:"/play/", hash:"#test",
    replace(url) {this.redirect=url;}, assign(url){this.next=url;}};
  const nodes = {};
  function getElementById(id) {
    return nodes[id] ??= {classList:{toggle(){}}, addEventListener(type, fn){this[type]=fn;}};
  }
  vm.runInNewContext(body, {location, URLSearchParams,
    localStorage:{getItem(key){return key === "dragonFistQuality" ? saved : null;},setItem(){}},
    document:{getElementById,addEventListener(){}}});
  return {location, apply:nodes["dragon-apply"],profile:nodes["dragon-profile"],quality:nodes["stellar-quality-select"]};
}
test("profile changes wait for apply and preserve resolution and unrelated parameters",()=>{
  const {location,apply,profile,quality}=setup("?fullresolution=1&v=4");
  assert.equal(profile.value,"");
  assert.equal(quality.value,"fullresolution");
  profile.value="balanced"; profile.change();
  assert.equal(apply.disabled,false);
  assert.equal(location.next,undefined);
  apply.click();
  assert.equal(location.next,"/play/?v=4&profile=balanced&fullresolution=1#test");
});
test("balanced resolution and distance profiles are independent",()=>{
  const {location,apply,profile,quality}=setup("?balanced=1&profile=lite");
  assert.equal(profile.value,"lite");
  assert.equal(quality.value,"balanced");
  profile.value="extreme";profile.change();
  profile.value="lite";profile.change();
  assert.equal(apply.disabled,true);
  profile.value="";profile.change();apply.click();
  assert.equal(location.next,"/play/?balanced=1#test");
});
test("saved resolution redirect retains profile and rejects unknown values",()=>{
  assert.equal(setup("?profile=balanced","lite").location.redirect,"/play/?profile=balanced&lite=1#test");
  assert.equal(setup("?profile=nope").profile.value,"");
});
