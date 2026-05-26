"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { checklistItems, seedLeads, seedTasks, seedTemplates } from "@/lib/seedData";
import { Lead, LeadStatus, Priority, Task, TaskStatus, Template } from "@/lib/types";

const STORAGE_KEY = "axiom-v1";
const leadStatuses: LeadStatus[] = ["New", "Contacted", "Follow-up Needed", "Waiting on Customer", "Won", "Lost"];
const taskStatuses: TaskStatus[] = ["Not Started", "In Progress", "Waiting", "Completed"];
const priorities: Priority[] = ["Low", "Medium", "High"];

const sections = [
  { id: "dashboard", label: "Dashboard", icon: "🏠" },
  { id: "leads", label: "Leads", icon: "👥" },
  { id: "tasks", label: "Tasks", icon: "✅" },
  { id: "templates", label: "Templates", icon: "✉️" },
  { id: "checklist", label: "Checklist", icon: "📋" }
] as const;

type StoredAxiomData = {
  leads?: Lead[];
  tasks?: Task[];
  templates?: Template[];
  checklist?: Record<string, boolean>;
};

type FieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  type?: string;
  onChange: (value: string) => void;
};

const todayLabel = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "short",
  day: "numeric"
}).format(new Date());

const formatDate = (date: string) => {
  if (!date) return "No date set";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${date}T12:00:00`));
};

const describeDueDate = (date: string, today: string, isComplete = false) => {
  if (isComplete) return "Completed";
  if (!date) return "No date set";
  const diffDays = Math.round((new Date(`${date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? "" : "s"}`;
  if (diffDays === 1) return "Tomorrow";
  return `Due ${formatDate(date)}`;
};

const copyText = async (text: string) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}

  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textArea);
    return copied;
  } catch {
    return false;
  }
};

const getDueCardEdge = (date: string, today: string, isComplete = false) => {
  if (isComplete) return "border-l-slate-300";
  if (date < today) return "border-l-red-500";
  if (date === today) return "border-l-amber-500";
  return "border-l-emerald-500";
};

function Field({ label, value, placeholder, type = "text", onChange }: FieldProps) {
  return <label className="grid gap-1"><span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span><input className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></label>;
}
function TextAreaField({ label, value, placeholder, onChange }: FieldProps) {
  return <label className="grid gap-1"><span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span><textarea className="min-h-24 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></label>;
}
function SelectField<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (value: T) => void }) {
  return <label className="grid gap-1"><span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span><select className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm" value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
}
const Badge = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>;

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>(seedLeads);
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [templates, setTemplates] = useState<Template[]>(seedTemplates);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [leadFilter, setLeadFilter] = useState<string>("All");
  const [taskFilter, setTaskFilter] = useState<string>("All");
  const [copyMessage, setCopyMessage] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState("");
  const [expandedLeads, setExpandedLeads] = useState<Record<string, boolean>>({});
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});
  const hasLoadedSavedData = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return void (hasLoadedSavedData.current = true);
    const frame = window.requestAnimationFrame(() => {
      try {
        const parsed = JSON.parse(saved) as StoredAxiomData;
        setLeads(parsed.leads ?? seedLeads); setTasks(parsed.tasks ?? seedTasks); setTemplates(parsed.templates ?? seedTemplates); setChecklist(parsed.checklist ?? {});
      } catch { localStorage.removeItem(STORAGE_KEY); } finally { hasLoadedSavedData.current = true; }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hasLoadedSavedData.current) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ leads, tasks, templates, checklist }));
    setLastSavedAt(new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date()));
  }, [leads, tasks, templates, checklist]);

  const today = new Date().toISOString().slice(0, 10);
  const activeLeads = useMemo(() => leads.filter((l) => !l.archived && l.status !== "Won" && l.status !== "Lost"), [leads]);
  const followUpsTodayCount = activeLeads.filter((l) => l.nextFollowUpDate === today).length;
  const overdueFollowUpsCount = activeLeads.filter((l) => l.nextFollowUpDate < today).length;
  const highPriorityTasksCount = tasks.filter((t) => t.priority === "High" && t.status !== "Completed").length;
  const openRequestsCount = tasks.filter((t) => t.status !== "Completed").length;

  const visibleLeads = useMemo(() => [...activeLeads].filter((lead) => {
    if (leadFilter === "All") return true;
    if (leadFilter === "Overdue") return lead.nextFollowUpDate < today;
    return lead.status === leadFilter;
  }).sort((a, b) => a.nextFollowUpDate.localeCompare(b.nextFollowUpDate)), [activeLeads, leadFilter, today]);

  const visibleTasks = useMemo(() => [...tasks].filter((task) => {
    if (taskFilter === "All") return true;
    if (taskFilter === "Due Today") return task.status !== "Completed" && task.dueDate === today;
    if (taskFilter === "Overdue") return task.status !== "Completed" && task.dueDate < today;
    if (taskFilter === "High Priority") return task.status !== "Completed" && task.priority === "High";
    if (taskFilter === "Waiting") return task.status === "Waiting";
    if (taskFilter === "Completed") return task.status === "Completed";
    return true;
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate)), [tasks, taskFilter, today]);

  const followUpsToday = visibleLeads.filter((lead) => lead.nextFollowUpDate === today);
  const overdueFollowUps = visibleLeads.filter((lead) => lead.nextFollowUpDate < today);
  const highPriorityTasks = visibleTasks.filter((task) => task.priority === "High" && task.status !== "Completed");
  const openClientRequests = visibleTasks.filter((task) => task.status !== "Completed");
  const dueChecklistItems = checklistItems.filter((item) => !checklist[item]);
  const checklistDone = checklistItems.filter((item) => checklist[item]).length;

  const addLead = () => setLeads((c) => [{ id: crypto.randomUUID(), name: "", businessName: "", contactInfo: "", leadSource: "", status: "New", lastContactDate: today, nextFollowUpDate: today, priority: "Medium", notes: "", nextAction: "" }, ...c]);
  const addTask = () => setTasks((c) => [{ id: crypto.randomUUID(), title: "", relatedClient: "", dueDate: today, priority: "Medium", status: "Not Started", notes: "" }, ...c]);

  return <main className="min-h-screen bg-stone-50 text-slate-950 pb-20 md:pb-8"><div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2 md:px-8">{sections.map((s)=><a key={s.id} href={`#${s.id}`} className="whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">{s.icon} {s.label}</a>)}</div></div>
  <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 md:px-8">
  <header id="dashboard" className="rounded-lg border border-slate-800 bg-slate-950 p-5 text-white"><p className="text-sm font-semibold uppercase tracking-wide text-amber-300">Axiom Follow-Up Command Center · {todayLabel}</p><h1 className="mt-3 text-3xl font-bold">Keep every lead and follow-up from falling through the cracks.</h1><p className="mt-2 text-sm text-slate-300">V1 demo with local storage only.{lastSavedAt ? ` Last saved at ${lastSavedAt}.` : ""}</p></header>

  <section className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm"><h2 className="text-xl font-bold">Today&apos;s Command Center</h2><p className="text-sm text-slate-600">Your daily triage: due follow-ups, overdue items, high-priority work, and checklist progress.</p><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{[["Follow-ups due today", followUpsToday.length],["Overdue follow-ups", overdueFollowUps.length],["High-priority tasks", highPriorityTasks.length],["Open client requests", openClientRequests.length],["Checklist due today", dueChecklistItems.length]].map(([l,v])=><div key={String(l)} className="rounded-lg border border-slate-200 bg-slate-50 p-3"><p className="text-xs font-semibold uppercase text-slate-500">{l}</p><p className="text-2xl font-bold">{Number(v)}</p></div>)}</div></section>

  <section id="checklist" className="rounded-lg border border-emerald-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="text-xl font-bold">📋 Daily Checklist</h2><p className="text-sm text-slate-600">Close the loop before ending the day.</p></div><Badge className="border-slate-200 bg-slate-50 text-slate-700">{checklistDone} / {checklistItems.length} Done</Badge></div><div className="mt-3 grid gap-2 md:grid-cols-2">{checklistItems.map((item)=><label key={item} className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2"><input type="checkbox" checked={Boolean(checklist[item])} onChange={()=>setChecklist((c)=>({...c,[item]:!c[item]}))}/><span className={checklist[item]?"text-sm text-slate-500 line-through":"text-sm text-slate-700"}>{item}</span></label>)}</div></section>

  <section id="leads" className="rounded-lg border border-sky-200 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-xl font-bold">👥 Leads</h2><p className="text-sm text-slate-600">Compact list with expand/collapse for details.</p></div><div className="flex flex-wrap gap-2">{["All","New","Follow-up Needed","Waiting on Customer","Won","Lost","Overdue"].map((f)=><button key={f} className={`rounded-md border px-3 py-1.5 text-sm ${leadFilter===f?"border-slate-900 bg-slate-900 text-white":"border-slate-200 bg-white"}`} onClick={()=>setLeadFilter(f)}>{f}</button>)}<button className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white" onClick={addLead}>Add Lead</button></div></div><div className="mt-3 grid gap-3">{visibleLeads.map((lead)=><article key={lead.id} className={`rounded-lg border border-l-4 border-slate-200 bg-slate-50 p-4 ${getDueCardEdge(lead.nextFollowUpDate,today)}`}><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold">{lead.businessName||"New lead"}</h3><p className="text-sm text-slate-600">{lead.status} · {lead.priority} · Next {formatDate(lead.nextFollowUpDate)}</p><p className="text-sm text-slate-600">{lead.nextAction||"No next action yet"}</p></div><button className="rounded-md border border-slate-300 px-3 py-1 text-sm" onClick={()=>setExpandedLeads((c)=>({...c,[lead.id]:!c[lead.id]}))}>{expandedLeads[lead.id]?"Collapse":"Expand"}</button></div>{expandedLeads[lead.id]&&<div className="mt-3 grid gap-3 md:grid-cols-3"><Field label="Contact Name" value={lead.name} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,name:v}:x))}/><Field label="Business Name" value={lead.businessName} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,businessName:v}:x))}/><Field label="Contact Info" value={lead.contactInfo} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,contactInfo:v}:x))}/><Field label="Lead Source" value={lead.leadSource} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,leadSource:v}:x))}/><Field label="Last Contact Date" type="date" value={lead.lastContactDate} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,lastContactDate:v}:x))}/><Field label="Next Follow-Up" type="date" value={lead.nextFollowUpDate} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,nextFollowUpDate:v}:x))}/><SelectField label="Status" value={lead.status} options={leadStatuses} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,status:v}:x))}/><SelectField label="Priority" value={lead.priority} options={priorities} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,priority:v}:x))}/><Field label="Next Action" value={lead.nextAction} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,nextAction:v}:x))}/><div className="md:col-span-3"><TextAreaField label="Notes" value={lead.notes} onChange={(v)=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,notes:v}:x))}/></div><div className="md:col-span-3 flex gap-3"><button className="text-sm font-semibold text-slate-600" onClick={()=>setLeads((c)=>c.map((x)=>x.id===lead.id?{...x,archived:true}:x))}>Archive</button><button className="text-sm font-semibold text-red-600" onClick={()=>setLeads((c)=>c.filter((x)=>x.id!==lead.id))}>Delete</button></div></div>}</article>)} </div></section>

  <section id="tasks" className="rounded-lg border border-violet-200 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-xl font-bold">✅ Tasks</h2><p className="text-sm text-slate-600">Compact task cards with quick filter views.</p></div><div className="flex flex-wrap gap-2">{["All","Due Today","Overdue","High Priority","Waiting","Completed"].map((f)=><button key={f} className={`rounded-md border px-3 py-1.5 text-sm ${taskFilter===f?"border-slate-900 bg-slate-900 text-white":"border-slate-200 bg-white"}`} onClick={()=>setTaskFilter(f)}>{f}</button>)}<button className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white" onClick={addTask}>Add Task</button></div></div><div className="mt-3 grid gap-3">{visibleTasks.map((task)=><article key={task.id} className={`rounded-lg border border-l-4 border-slate-200 bg-slate-50 p-4 ${getDueCardEdge(task.dueDate,today,task.status==="Completed")}`}><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold">{task.title||"New task"}</h3><p className="text-sm text-slate-600">{task.relatedClient||"No client"} · {task.priority} · {task.status}</p><p className="text-sm text-slate-600">{describeDueDate(task.dueDate,today,task.status==="Completed")}</p></div><button className="rounded-md border border-slate-300 px-3 py-1 text-sm" onClick={()=>setExpandedTasks((c)=>({...c,[task.id]:!c[task.id]}))}>{expandedTasks[task.id]?"Collapse":"Expand"}</button></div>{expandedTasks[task.id]&&<div className="mt-3 grid gap-3 md:grid-cols-3"><Field label="Task Title" value={task.title} onChange={(v)=>setTasks((c)=>c.map((x)=>x.id===task.id?{...x,title:v}:x))}/><Field label="Related Client" value={task.relatedClient} onChange={(v)=>setTasks((c)=>c.map((x)=>x.id===task.id?{...x,relatedClient:v}:x))}/><Field label="Due Date" type="date" value={task.dueDate} onChange={(v)=>setTasks((c)=>c.map((x)=>x.id===task.id?{...x,dueDate:v}:x))}/><SelectField label="Priority" value={task.priority} options={priorities} onChange={(v)=>setTasks((c)=>c.map((x)=>x.id===task.id?{...x,priority:v}:x))}/><SelectField label="Task Status" value={task.status} options={taskStatuses} onChange={(v)=>setTasks((c)=>c.map((x)=>x.id===task.id?{...x,status:v}:x))}/><div className="md:col-span-3"><TextAreaField label="Notes" value={task.notes} onChange={(v)=>setTasks((c)=>c.map((x)=>x.id===task.id?{...x,notes:v}:x))}/></div><div className="md:col-span-3 flex gap-3"><button className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700" onClick={()=>setTasks((c)=>c.map((x)=>x.id===task.id?{...x,status:"Completed"}:x))}>Mark Complete</button><button className="text-sm font-semibold text-slate-600" onClick={()=>setTasks((c)=>c.filter((x)=>x.id!==task.id))}>Archive/Delete</button></div></div>}</article>)}</div></section>

  <section id="templates" className="rounded-lg border border-amber-200 bg-white p-4 shadow-sm"><h2 className="text-xl font-bold">✉️ Templates</h2><p className="text-sm text-slate-600">Reusable messages for fast follow-up (kept lower in hierarchy).</p>{copyMessage && <p className="mt-2 text-sm font-semibold text-slate-700">{copyMessage}</p>}<div className="mt-3 grid gap-3 md:grid-cols-2">{templates.map((t)=><article key={t.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4"><Field label="Template Name" value={t.name} onChange={(v)=>setTemplates((c)=>c.map((x)=>x.id===t.id?{...x,name:v}:x))}/><div className="mt-3"><TextAreaField label="Template Body" value={t.body} onChange={(v)=>setTemplates((c)=>c.map((x)=>x.id===t.id?{...x,body:v}:x))}/></div><button className="mt-3 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-700" onClick={async ()=>setCopyMessage((await copyText(t.body))?"Template copied.":"Copy blocked.")}>Copy Template</button></article>)}</div></section>

  <section className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">Active leads: {activeLeads.length} · Follow-ups today: {followUpsTodayCount} · Overdue: {overdueFollowUpsCount} · Open requests: {openRequestsCount} · High priority: {highPriorityTasksCount}.</section>
  </div>
  <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white md:hidden"><div className="grid grid-cols-5">{sections.map((s)=><a key={s.id} href={`#${s.id}`} className="px-1 py-2 text-center text-xs font-semibold text-slate-700">{s.icon}<div>{s.label}</div></a>)}</div></nav>
  </main>;
}
