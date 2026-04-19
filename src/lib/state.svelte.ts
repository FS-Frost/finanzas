import z from "zod";
import { BuildInfo } from "./buildInfo";
import { Page } from "./page";

export const Motif = z.object({
    id: z.string().uuid(),
    name: z.string().min(1),
});

export type Motif = z.infer<typeof Motif>;

export const Expense = z.object({
    id: z.string().uuid(),
    amount: z.number().min(0),
    motifId: z.string().uuid(),
    date: z.string(), // dd-mm-yyyy
    attachments: z.array(z.string()).default([]), // Base64 or ObjectURLs for now
});

export type Expense = z.infer<typeof Expense>;

export const State = z.object({
    activePage: Page,
    buildInfo: BuildInfo,
    expenses: z.array(Expense).default([]),
    motifs: z.array(Motif).default([]),
});

export type State = z.infer<typeof State>;

const STORAGE_KEY = "finanzas_state";

function loadState(): State {
    const defaultState: State = {
        activePage: "home",
        buildInfo: BuildInfo.parse({}),
        expenses: [],
        motifs: [],
    };

    if (typeof window === "undefined") return defaultState;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaultState;

    try {
        return State.parse(JSON.parse(saved));
    } catch (e) {
        console.error("Failed to load state", e);
        return defaultState;
    }
}

export const appState = $state<State>(loadState());

$effect.root(() => {
    $effect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    });
});

