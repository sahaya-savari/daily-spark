import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { habitActions, STORAGE_KEYS, useHabitStore } from "@/lib/habits/store";
import { TodayLayoutControls } from "./TodayLayoutControls";
const {notify}=vi.hoisted(()=>({notify:vi.fn()}));
vi.mock("sonner",()=>({toast:notify}));
const Harness=()=>{const {settings}=useHabitStore();return <TodayLayoutControls settings={settings}/>;};
describe("voluntary simpler Today preset",()=>{
  beforeEach(()=>{localStorage.clear();habitActions.clearAll();notify.mockClear();});
  it("changes only layout settings and Undo preserves unrelated later changes",()=>{
    habitActions.add({name:"Keep my history",emoji:"K"});
    habitActions.updateSettings({todayShowNextUp:true,todayShowWeeklyRhythm:true,todayPlannerEnabled:true,todayCompletedDisplay:"show",themeMode:"minimal"});
    const history=localStorage.getItem(STORAGE_KEYS.habits);
    render(<Harness/>);
    fireEvent.click(screen.getByRole("button",{name:"Use simpler layout"}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.settings)!)).toMatchObject({todayShowNextUp:false,todayShowWeeklyRhythm:false,todayPlannerEnabled:false,todayCompletedDisplay:"last",themeMode:"minimal"});
    expect(localStorage.getItem(STORAGE_KEYS.habits)).toBe(history);
    act(()=>{habitActions.updateSettings({rolloverHour:4});});
    const action=notify.mock.calls[0][1].action;
    expect(action.label).toBe("Undo");
    act(()=>action.onClick());
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.settings)!)).toMatchObject({todayShowNextUp:true,todayShowWeeklyRhythm:true,todayPlannerEnabled:true,todayCompletedDisplay:"show",themeMode:"minimal",rolloverHour:4});
  });
});
