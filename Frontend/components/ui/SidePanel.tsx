import type { ReactNode, RefObject } from "react";
import { CloseIcon } from "@/components/ui/icons";

/**
 * A modal <dialog>, which brings Escape-to-close, focus handling and an inert page behind it.
 * It hugs its content: a sheet from the bottom on phones, a floating card on the right from sm up.
 */
export function SidePanel({
  ref,
  id,
  icon,
  title,
  subtitle,
  closeLabel,
  children,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  id: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-heading`}
      onClick={(event) => {
        // the panel's content covers the dialog, so a click on the dialog itself is on the backdrop
        if (event.target === event.currentTarget) close();
      }}
      className="mt-auto max-h-[88dvh] w-full max-w-none translate-y-full overflow-hidden rounded-t-[2rem] bg-linen text-ink shadow-[0_40px_80px_-20px_rgb(var(--rgb-espresso)/0.6)] transition-[translate,display,overlay] transition-discrete duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] backdrop:bg-espresso/45 backdrop:backdrop-blur-sm open:translate-y-0 starting:open:translate-y-full sm:mb-auto sm:ml-auto sm:mr-4 sm:mt-4 sm:max-h-[calc(100dvh-2rem)] sm:w-[27rem] sm:translate-x-[110%] sm:translate-y-0 sm:rounded-[2rem] sm:open:translate-x-0 sm:starting:open:translate-x-[110%] sm:starting:open:translate-y-0"
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="flex shrink-0 items-center gap-3.5 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun text-espresso shadow-[0_12px_22px_-12px_rgb(var(--rgb-coral)/0.9)]">
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={`${id}-heading`} className="truncate font-display text-2xl leading-tight">
              {title}
            </h2>
            <p className="truncate text-xs text-ink-dim">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={closeLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-ink-dim shadow-sm transition-[color,rotate] duration-300 hover:rotate-90 hover:text-clay"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
