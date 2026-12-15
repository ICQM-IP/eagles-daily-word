import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing';
import {collection, collectionGroup, deleteField, doc, getDoc, getDocs, query, serverTimestamp,
  setDoc, updateDoc, where, writeBatch} from 'firebase/firestore';
import {DAY, dateKey, midnight} from '../site/model.js';

const projectId = 'demo-eagles';
const member = (nickname, role = 'student', active = true, shareProgress = false) => ({nickname,role,active,shareProgress});
const schedule = {title:'Rule test',subtitle:'',mode:'countdown',start:midnight(dateKey(Date.now()))-DAY,days:['LUK 1','LUK 2','LUK 3']};
const account = (db, uid) => doc(db,'members',uid);
const plan = (db,id = 'luke') => doc(db,'plans',id);
const check = (db,uid,key) => doc(db,'plans','luke','checks',uid,'days',String(key));
const summary = (db,uid) => doc(db,'plans','luke','progress',uid);
const nest = (db,uid) => doc(db,'plans','luke','nest',uid);
const post = (db,id) => doc(db,'posts',id);
const reply = (db,parent,id) => doc(db,'posts',parent,'replies',id);
const pending = (uid,body = '測試') => ({uid,body,status:'pending',createdAt:serverTimestamp()});
let env, student, peer, teacher, outside, inactive, visitor;
before(async () => {
  env = await initializeTestEnvironment({projectId,firestore:{rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await Promise.all([
      setDoc(account(db,'student'),member('晨星','student',true,true)),
      setDoc(account(db,'peer'),member('小羽')),
      setDoc(account(db,'teacher'),member('老師','teacher')),
      setDoc(account(db,'inactive'),member('已停用','student',false,true)),
      setDoc(plan(db),schedule),
    ]);
  });
  [student,peer,teacher,outside,inactive] = ['student','peer','teacher','outside','inactive']
    .map((uid) => env.authenticatedContext(uid).firestore());
  visitor = env.unauthenticatedContext().firestore();
});
after(async () => env?.cleanup());

test('membership gates team data and guards role, consent and activation', async () => {
  for (const db of [visitor,outside,inactive]) {
    await assertFails(getDoc(plan(db)));
    await assertFails(getDocs(collection(db,'posts')));
  }
  await assertSucceeds(getDoc(account(inactive,'inactive')));
  await assertSucceeds(getDoc(plan(student)));
  await assertSucceeds(getDocs(query(collection(student,'members'),where('active','==',true))));
  await assertFails(getDocs(collection(student,'members')));
  await assertFails(getDoc(account(student,'inactive')));
  await assertFails(updateDoc(account(student,'student'),{role:'teacher'}));
  await assertFails(setDoc(account(outside,'outside'),member('外人','student')));
  await assertFails(setDoc(account(teacher,'extra-teacher'),member('其他','teacher')));
  await assertFails(setDoc(account(teacher,'consent'),member('同意','student',true,true)));
  await assertSucceeds(setDoc(account(teacher,'new'),member('新隊員')));
  await assertFails(updateDoc(account(teacher,'new'),{shareProgress:true}));
  await assertSucceeds(updateDoc(account(teacher,'new'),{active:false,nickname:'改名'}));
});

test('only active teachers rename members or unclaimed invites, without changing identity or access', async () => {
  const invite = db => doc(db,'invites','rename@example.org');
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(account(db,'colleague'),member('同事','teacher'));
    await setDoc(invite(db),{uid:'',nickname:'原有暱稱'});
  });
  for (const uid of ['teacher','colleague','peer','inactive']) {
    await assertSucceeds(updateDoc(account(teacher,uid),{nickname:'新暱稱'}));
    for (const db of [student,inactive,visitor]) {
      await assertFails(updateDoc(account(db,uid),{nickname:'未授權更改'}));
    }
  }
  const colleague = account(teacher,'colleague');
  for (const fields of [{nickname:''},{nickname:'x'.repeat(33)},{nickname:'同事',active:false},
    {nickname:'同事',role:'student'},{nickname:'同事',shareProgress:true}]) {
    await assertFails(updateDoc(colleague,fields));
  }
  await assertSucceeds(updateDoc(invite(teacher),{nickname:'首次登入用名'}));
  await assertFails(updateDoc(invite(student),{nickname:'其他'}));
  await assertFails(updateDoc(invite(teacher),{nickname:'其他',uid:'peer'}));
  await env.withSecurityRulesDisabled(async context => {
    await updateDoc(invite(context.firestore()),{uid:'peer'});
  });
  await assertFails(updateDoc(invite(teacher),{nickname:'已啟用'}));
});

function batchCheck(db,uid,index,count,key=String(index),nestCount=count) {
  const batch = writeBatch(db);
  batch.set(check(db,uid,key),{index,at:serverTimestamp()});
  batch.set(summary(db,uid),{count,last:key,at:serverTimestamp()});
  batch.set(nest(db,uid),{count:nestCount});
  return batch.commit();
}
test('atomic check-in validates dates, identity, key, increment and count-only privacy', async () => {
  await assertFails(setDoc(check(student,'student',0),{index:0,at:serverTimestamp()}));
  await assertFails(setDoc(nest(student,'student'),{count:2}));
  await assertFails(batchCheck(student,'peer',0,1));
  await assertFails(batchCheck(student,'student',2,1));
  await assertFails(batchCheck(student,'student',0,1,'00'));
  await assertFails(batchCheck(student,'student',0,1,'0',999));
  await assertSucceeds(batchCheck(student,'student',1,1));
  await assertFails(batchCheck(student,'student',1,2));
  await assertFails(batchCheck(student,'student',0,3));
  await assertSucceeds(batchCheck(student,'student',0,2));
  assert.deepEqual((await assertSucceeds(getDoc(nest(peer,'student')))).data(),{count:2});
  await assertFails(getDoc(check(peer,'student',0)));
  await assertFails(getDoc(summary(peer,'student')));
  await assertFails(getDocs(collection(peer,'plans','luke','nest')));
  await assertFails(getDoc(nest(visitor,'student')));
  await assertSucceeds(getDoc(check(teacher,'student',0)));
  await assertFails(updateDoc(account(student,'student'),{shareProgress:false}));
  await env.withSecurityRulesDisabled(async context => {
    await updateDoc(account(context.firestore(),'student'),{shareProgress:false});
  });
  await assertSucceeds(getDoc(nest(peer,'student')));
  await assertSucceeds(getDoc(nest(student,'student')));
  await assertSucceeds(getDoc(nest(teacher,'student')));
});
test('chapter comments publish immediately; only teachers remove and restore', async () => {
  const published = (uid) => ({uid,body:'Sharing',status:'approved',createdAt:serverTimestamp()});
  const chapter = (uid,index=0) => ({...published(uid),planId:'luke',dayIndex:index});
  for (const [db,uid] of [[visitor,'visitor'],[outside,'outside'],[inactive,'inactive']]) {
    await assertFails(setDoc(post(db,'blocked-'+uid),chapter(uid)));
  }
  await assertFails(setDoc(post(student,'impersonation'),chapter('peer')));
  await assertFails(setDoc(post(student,'future'),chapter('student',2)));
  await assertFails(setDoc(post(student,'negative'),chapter('student',-1)));
  await assertFails(setDoc(post(student,'fraction'),chapter('student',0.5)));
  await assertFails(setDoc(post(student,'missing-plan'),{...chapter('student'),planId:'missing'}));
  await assertFails(setDoc(post(student,'no-context'),published('student')));
  await assertFails(setDoc(post(student,'empty'),{...chapter('student'),body:''}));
  await assertFails(setDoc(post(student,'long'),{...chapter('student'),body:'x'.repeat(1801)}));
  await assertFails(setDoc(post(student,'extra'),{...chapter('student'),extra:true}));
  await assertFails(setDoc(post(student,'pending'),{...chapter('student'),status:'pending'}));
  await assertSucceeds(setDoc(post(student,'open'),chapter('student')));
  await assertSucceeds(getDoc(post(peer,'open')));
  await assertSucceeds(getDocs(query(collection(peer,'posts'),where('status','==','approved'))));
  await assertFails(updateDoc(post(student,'open'),{status:'hidden'}));
  await assertFails(updateDoc(post(peer,'open'),{body:'changed'}));
  await assertFails(updateDoc(post(teacher,'open'),{status:'hidden',body:'changed'}));
  await assertSucceeds(setDoc(reply(peer,'open','r1'),published('peer')));
  await assertSucceeds(getDoc(reply(student,'open','r1')));
  await assertFails(updateDoc(reply(peer,'open','r1'),{status:'hidden'}));
  await assertSucceeds(updateDoc(reply(teacher,'open','r1'),{status:'hidden'}));
  await assertFails(getDoc(reply(student,'open','r1')));
  await assertSucceeds(updateDoc(reply(teacher,'open','r1'),{status:'approved'}));
  await assertSucceeds(updateDoc(post(teacher,'open'),{status:'hidden'}));
  await assertFails(getDoc(post(peer,'open')));
  await assertFails(getDoc(reply(peer,'open','r1')));
  await assertFails(setDoc(reply(peer,'open','r2'),published('peer')));
  await assertSucceeds(getDoc(reply(teacher,'open','r1')));
  await assertSucceeds(updateDoc(post(teacher,'open'),{status:'approved'}));
  await assertSucceeds(getDoc(reply(student,'open','r1')));
  await assertSucceeds(setDoc(post(teacher,'teacher-post'),chapter('teacher')));
});

test('teachers can backdate plans and preserve chapters of started plans', async () => {
  const future = {...schedule,start:schedule.start+5*DAY};
  await assertSucceeds(setDoc(plan(teacher,'backdated'),schedule));
  await assertFails(setDoc(plan(student,'backdated-student'),schedule));
  await assertFails(setDoc(plan(student,'fake'),future));
  await assertSucceeds(setDoc(plan(teacher,'new'),future));
  await assertSucceeds(updateDoc(plan(teacher,'new'),{days:['MAT 1']}));
  await assertSucceeds(updateDoc(plan(teacher,'new'),{start:schedule.start}));
  await assertFails(updateDoc(plan(teacher,'new'),{days:['MAT 2']}));
  await assertFails(updateDoc(plan(teacher),{days:['LUK 5']}));
  await assertFails(updateDoc(plan(teacher),{start:future.start}));
  await assertSucceeds(updateDoc(plan(teacher),{title:'更正名稱'}));
});

test('only a rostered address can claim a student profile once without email verification', async () => {
  const email = 'eagle@example.org';
  const ticket = (db) => doc(db,'invites',email);
  const invite = {nickname:'Eagle',uid:''};
  const candidate = (uid, address, verified) => env.authenticatedContext(uid,{email:address,email_verified:verified}).firestore();
  function claim(db, uid, profile = member('Eagle')) {
    const batch = writeBatch(db);
    batch.set(account(db,uid),profile);
    batch.update(ticket(db),{uid});
    return batch.commit();
  }
  const invited = candidate('joiner',email,false);
  await assertFails(setDoc(ticket(student),invite));
  await assertSucceeds(setDoc(ticket(teacher),invite));
  await assertFails(getDocs(collection(invited,'invites')));
  await assertFails(claim(candidate('wrong','other@example.org',true),'wrong'));
  await assertFails(claim(invited,'joiner',member('Other')));
  await assertFails(setDoc(account(invited,'joiner'),member('Eagle')));
  await assertSucceeds(claim(invited,'joiner'));
  await assertFails(claim(candidate('second',email,true),'second'));
  await assertSucceeds(updateDoc(account(teacher,'joiner'),{active:false}));
  await assertFails(getDoc(plan(invited)));
  await assertFails(claim(invited,'joiner'));
  await assertSucceeds(updateDoc(account(teacher,'joiner'),{active:true}));
  await assertSucceeds(getDoc(plan(invited)));
});

test('only teachers can remove a plan and restore its existing records', async () => {
  await assertFails(updateDoc(plan(student),{archived:true}));
  await assertSucceeds(updateDoc(plan(teacher),{archived:true}));
  await assertFails(updateDoc(plan(teacher),{archived:deleteField(),title:'Changed during restore'}));
  await assertFails(batchCheck(peer,'peer',0,1));
  await assertFails(setDoc(post(peer,'archived-plan'),{
    planId:'luke', dayIndex:0, uid:'peer', body:'Test', status:'approved', createdAt:serverTimestamp(),
  }));
  await assertSucceeds(getDoc(check(teacher,'student',0)));
  await assertSucceeds(updateDoc(plan(teacher),{archived:deleteField()}));
  await assertSucceeds(batchCheck(peer,'peer',0,1));
});

test('private journal and prayer approval boundaries',async()=>{
  const journal=db=>doc(db,'journals/student/entries/day_one');
  await assertSucceeds(setDoc(journal(student),{note:'reflection',ref:'LUK 1',at:serverTimestamp()}));
  for(const other of [teacher,peer,outside,inactive,visitor])await assertFails(getDoc(journal(other)));
  const item=db=>doc(db,'garden/testPrayer');
  const prayer={uid:'student',pin:false,body:'Thank you',status:'pending',at:serverTimestamp(),answered:false};
  await assertFails(setDoc(item(student),{...prayer,status:'approved'}));
  await assertSucceeds(setDoc(item(student),prayer));
  await assertFails(getDoc(item(peer)));
  await assertFails(updateDoc(item(student),{status:'approved'}));
  await assertSucceeds(updateDoc(item(teacher),{status:'approved'}));
  await assertSucceeds(getDoc(item(peer)));
  await assertFails(updateDoc(item(peer),{answered:true}));
  await assertSucceeds(updateDoc(item(student),{answered:true}));
  await assertFails(setDoc(doc(peer,'encouragement/stest_student'),{uid:'student',target:'stest',type:1}));
  await assertSucceeds(setDoc(doc(student,'encouragement/stest_student'),{uid:'student',target:'stest',type:1}));
  await assertFails(setDoc(doc(student,'highlights/test'),{pin:true,feature:true,at:serverTimestamp()}));
  await assertSucceeds(setDoc(plan(teacher,'custom'),{...schedule,offsets:[0,4,5],guide:{rows:[]}}));
  await assertFails(setDoc(post(student,'futureCustom'),{uid:'student',planId:'custom',dayIndex:1,body:'later',status:'approved',createdAt:serverTimestamp()}));
});
