import { act, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const bridge=vi.hoisted(()=>({locked:true,listener:null as null|((event:{actionId:string;notification:{extra:{habitId:string;day:string;at:number}}})=>void)}));
vi.mock('@capacitor/core',async importOriginal=>{const original=await importOriginal<typeof import('@capacitor/core')>();return {...original,Capacitor:{...original.Capacitor,isNativePlatform:()=>true,getPlatform:()=> 'android'}};});
vi.mock('@capacitor/local-notifications',()=>({LocalNotifications:{addListener:vi.fn((_name,callback)=>{bridge.listener=callback;return Promise.resolve({remove:vi.fn()});}),registerActionTypes:vi.fn(async()=>{}),createChannel:vi.fn(async()=>{}),getPending:vi.fn(async()=>({notifications:[]})),checkPermissions:vi.fn(async()=>({display:'granted'})),schedule:vi.fn(async()=>{}),cancel:vi.fn(async()=>{})}}));
vi.mock('@/lib/habits/lock',async importOriginal=>{const original=await importOriginal<typeof import('@/lib/habits/lock')>();return {...original,useAppLockStore:()=>({isLocked:bridge.locked,isEnabled:true,isBiometricEnabled:false,timeoutMinutes:1})};});
import { DailySparkApp } from '@/components/app/DailySparkApp';
import { habitActions, STORAGE_KEYS } from '@/lib/habits/store';
import { todayKey } from '@/lib/habits/dates';

describe('notification authentication gate',()=>{
 beforeEach(()=>{localStorage.clear();habitActions.clearAll();habitActions.updateSettings({rolloverHour:0});bridge.locked=true;bridge.listener=null;});
 it.each(['done','snooze'] as const)('holds %s until unlock and applies it only once',async(action)=>{
  const habit=habitActions.add({name:'Private reminder',emoji:'T'});
  const view=render(<DailySparkApp/>);
  await waitFor(()=>expect(bridge.listener).not.toBeNull());
  const event={actionId:action,notification:{extra:{habitId:habit.id,day:todayKey(new Date()),at:Date.now()-1000}}};
  act(()=>bridge.listener!(event));
  expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!)[0].completedDates).toEqual([]);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!)[0].snoozedUntil).toBeUndefined();
  bridge.locked=false;view.rerender(<DailySparkApp/>);
  await waitFor(()=>{
   const saved=JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!)[0];
   if(action==='done')expect(saved.completedDates).toHaveLength(1);
   else expect(saved.snoozedUntil).toBeGreaterThan(Date.now()+290000);
  });
  const before=localStorage.getItem(STORAGE_KEYS.habits);
  act(()=>bridge.listener!(event));
  expect(localStorage.getItem(STORAGE_KEYS.habits)).toBe(before);
 });
});
