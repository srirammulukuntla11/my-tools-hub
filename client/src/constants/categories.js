import { AppWindow, Bot, Box, BrainCircuit, Terminal, Workflow } from 'lucide-react';

export const TOOL_CATEGORIES = [
  'AI Agents',
  'n8n Automations',
  'AI/ML Projects',
  'Developer Tools',
  'Full Stack Applications',
  'Other',
];

export const CATEGORY_STYLES = {
  'AI Agents':
    'bg-violet-500/10 text-violet-700 border-violet-500/20 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/20',
  'n8n Automations':
    'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/20',
  'AI/ML Projects':
    'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/20',
  'Developer Tools':
    'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/20',
  'Full Stack Applications':
    'bg-indigo-500/10 text-indigo-700 border-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-400/20',
  Other:
    'bg-zinc-500/10 text-zinc-700 border-zinc-500/20 dark:bg-zinc-500/15 dark:text-zinc-300 dark:border-zinc-400/20',
};

export const CATEGORY_META = {
  'AI Agents': {
    icon: Bot,
    dot: 'bg-violet-500',
    iconBg: 'bg-violet-500/10 text-violet-600 ring-violet-500/20 dark:text-violet-400',
  },
  'n8n Automations': {
    icon: Workflow,
    dot: 'bg-amber-500',
    iconBg: 'bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400',
  },
  'AI/ML Projects': {
    icon: BrainCircuit,
    dot: 'bg-sky-500',
    iconBg: 'bg-sky-500/10 text-sky-600 ring-sky-500/20 dark:text-sky-400',
  },
  'Developer Tools': {
    icon: Terminal,
    dot: 'bg-emerald-500',
    iconBg: 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400',
  },
  'Full Stack Applications': {
    icon: AppWindow,
    dot: 'bg-indigo-500',
    iconBg: 'bg-indigo-500/10 text-indigo-600 ring-indigo-500/20 dark:text-indigo-400',
  },
  Other: {
    icon: Box,
    dot: 'bg-zinc-500',
    iconBg: 'bg-zinc-500/10 text-zinc-600 ring-zinc-500/20 dark:text-zinc-400',
  },
};

export const PROMPT_CATEGORIES = [
  'Career & Resume',
  'Coding',
  'Research',
  'Automation',
  'Writing',
  'Other',
];

export const PROMPT_CATEGORY_STYLES = {
  'Career & Resume':
    'bg-violet-500/10 text-violet-700 border-violet-500/20 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/20',
  Coding:
    'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/20',
  Research:
    'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/20',
  Automation:
    'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/20',
  Writing:
    'bg-indigo-500/10 text-indigo-700 border-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-400/20',
  Other:
    'bg-zinc-500/10 text-zinc-700 border-zinc-500/20 dark:bg-zinc-500/15 dark:text-zinc-300 dark:border-zinc-400/20',
};

export const PROMPT_CATEGORY_META = {
  'Career & Resume': { dot: 'bg-violet-500' },
  Coding: { dot: 'bg-emerald-500' },
  Research: { dot: 'bg-sky-500' },
  Automation: { dot: 'bg-amber-500' },
  Writing: { dot: 'bg-indigo-500' },
  Other: { dot: 'bg-zinc-500' },
};

export function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
