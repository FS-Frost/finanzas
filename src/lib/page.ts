import z from 'zod';

const PAGES = [
    "home",
] as const;

export const Page = z.enum(PAGES);

export type Page = z.infer<typeof Page>;
