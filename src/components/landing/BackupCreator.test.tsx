import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { BackupCreator } from "./BackupCreator";
import { inspectBackup } from "@/lib/habits/logic";
import { todayKey } from "@/lib/habits/dates";
const { save }=vi.hoisted(()=>({save:vi.fn().mockResolvedValue(undefined)}));
vi.mock("@/lib/exportFile",()=>({exportTextFile:save}));
vi.mock("@tanstack/react-router",()=>({Link:({to,children,...props}:{to:string;children:React.ReactNode})=><a href={to} {...props}>{children}</a>}));

describe("website streak creator",()=>{
  it("starts empty, previews 150 days and downloads a validator-compatible file",async()=>{
    render(<BackupCreator/>);
    expect(screen.getByLabelText("Streak name")).toHaveValue("");
    expect(screen.getByRole("button",{name:"Download backup"})).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Streak name"),{target:{value:"Snapshot"}});
    fireEvent.change(screen.getByLabelText("Completed days"),{target:{value:"150"}});
    expect(screen.getByText("150 days; today still pending")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Download backup"}));
    expect(save).toHaveBeenCalled();
    const [json,filename]=save.mock.calls.at(-1)!;
    expect(inspectBackup(json,todayKey()).parsed.habits[0].currentStreak).toBe(150);
    expect(filename).toMatch(/^Daily-Spark-streak-backup-\d{4}-\d{2}-\d{2}\.json$/);
    expect(await screen.findByText(/Backup download started/)).toBeInTheDocument();
  });
  it("adds and removes rows without changing the remaining draft IDs, and Clear resets",()=>{
    render(<BackupCreator/>);
    const firstId=screen.getByLabelText("Streak name").id;
    fireEvent.click(screen.getByRole("button",{name:"Add another streak"}));
    expect(screen.getAllByLabelText("Streak name")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button",{name:"Remove streak 2"}));
    expect(screen.getByLabelText("Streak name").id).toBe(firstId);
    fireEvent.change(screen.getByLabelText("Streak name"),{target:{value:"Clear me"}});
    fireEvent.click(screen.getByRole("button",{name:"Clear"}));
    expect(screen.getByLabelText("Streak name")).toHaveValue("");
    expect(screen.getByLabelText("Streak name").id).not.toBe(firstId);
    expect(within(screen.getByRole("group",{name:"Streak 1"})).getByLabelText("Completed days")).toHaveValue(null);
  });
});
