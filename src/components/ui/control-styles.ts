import { cn } from "cn"

/**
 * Shared dropdown styling.
 *
 * Every dropdown in the complaint flow (and any future dropdown) uses these
 * classes so the trigger, panel, options, and focus states stay identical.
 */
export const controlTriggerClass = cn(
  "group flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-900 transition-colors outline-none select-none",
  "hover:border-slate-400 hover:bg-slate-50/60",
  "focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20",
  "data-[popup-open]:border-blue-500 data-[popup-open]:ring-2 data-[popup-open]:ring-blue-500/20",
  "disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-70",
)

export const controlValueClass = "min-w-0 flex-1 whitespace-normal break-words"

export const controlPanelClass = cn(
  "z-50 max-h-[min(20rem,var(--available-height,80vh))] w-max max-w-[min(28rem,calc(100vw-2rem))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg border border-slate-200 bg-white p-1 text-slate-900 shadow-md outline-none",
)

export const controlPanelMotionClass = cn(
  "origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 ease-out",
  "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
  "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
)

export const controlItemClass = cn(
  "relative flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm text-slate-700 outline-none select-none",
  "data-[highlighted]:bg-slate-100 data-[highlighted]:text-slate-900",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
)

export const controlItemTextClass = "min-w-0 flex-1 whitespace-normal break-words"

export const controlLabelClass = "px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500"

export const controlSeparatorClass = "my-1 h-px bg-slate-200"
