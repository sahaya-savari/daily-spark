import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { DailySparkApp } from "@/components/app/DailySparkApp";
import { habitActions, STORAGE_KEYS } from "@/lib/habits/store";

describe("installed app habit completion controls", () => {
  beforeEach(() => {
    localStorage.clear();
    habitActions.clearAll();
    localStorage.setItem("daily-spark-onboarding-complete-v1", "true");
  });
  function habitsTab() {
    const nav=screen.getByRole("navigation",{name:"Mobile navigation"});
    fireEvent.click(within(nav).getByRole("button",{name:"Habits"}));
  }
  it("exposes a native checked state and saves completion and undo", () => {
    habitActions.add({name:"Accessible daily habit",emoji:"A"});
    render(<DailySparkApp />);habitsTab();
    const checkbox=screen.getByRole("checkbox",{name:"Complete Accessible daily habit today"});
    expect(checkbox).toHaveAttribute("type","checkbox");
    fireEvent.click(checkbox);
    expect(screen.getByRole("checkbox",{name:"Undo Accessible daily habit today"})).toBeChecked();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!)[0].completedDates).toHaveLength(1);
    fireEvent.click(screen.getByRole("checkbox",{name:"Undo Accessible daily habit today"}));
    expect(screen.getByRole("checkbox",{name:"Complete Accessible daily habit today"})).not.toBeChecked();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!)[0].completedDates).toEqual([]);
  });
  it("opens the amount editor instead of marking a quantity habit complete", () => {
    habitActions.add({name:"Water amount",emoji:"W",kind:"quantitative",targetValue:10,unit:"cups"});
    render(<DailySparkApp />);habitsTab();
    fireEvent.click(screen.getByRole("checkbox",{name:"Complete Water amount today"}));
    expect(screen.getByRole("dialog",{name:"Edit check-in"})).toBeInTheDocument();
    expect(screen.getByRole("spinbutton",{name:"Recorded amount"})).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.habits)!)[0].completedDates).toEqual([]);
  });
});
