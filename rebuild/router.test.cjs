const {test}=require('node:test');const assert=require('node:assert/strict');const {route}=require('./router.cjs');
test('English',()=>assert.equal(route('open chrome'),'chrome'));
test('Hinglish',()=>assert.equal(route('calculator kholo'),'calculator'));
test('Hindi',()=>assert.equal(route('क्रोम खोलो'),'chrome'));
test('Reject arbitrary commands',()=>assert.equal(route('delete all files'),null));
