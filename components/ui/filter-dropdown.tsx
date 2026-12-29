"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterDropdownOption<TValue extends string> {
  readonly value: TValue;
  readonly label: string;
  readonly description?: string;
  readonly count?: number;
  /** Kelas token warna Tailwind untuk indikator semantik (mis. "bg-success"). */
  readonly dotClassName?: string;
}

export interface FilterDropdownProps<TValue extends string> {
  id?: string;
  label: string;
  options: readonly FilterDropdownOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  /** Nilai default yang dianggap "belum memfilter" untuk penanda visual aktif. */
  defaultValue?: TValue;
  icon?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  align?: "left" | "right";
  className?: string;
  menuClassName?: string;
}

export function FilterDropdown<TValue extends string>({
  id,
  label,
  options,
  value,
  onChange,
  defaultValue,
  icon,
  placeholder = "Pilih filter",
  disabled = false,
  align = "left",
  className,
  menuClassName,
}: FilterDropdownProps<TValue>) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-trigger`;
  const labelId = `${generatedId}-label`;
  const listboxId = `${generatedId}-listbox`;

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const isFiltered =
    defaultValue !== undefined ? value !== defaultValue : false;

  const safeActiveIndex =
    options.length === 0
      ? -1
      : activeIndex >= 0 && activeIndex < options.length
        ? activeIndex
        : 0;

  const activeOption =
    safeActiveIndex >= 0 ? options[safeActiveIndex] : undefined;

  const getOptionId = (index: number) => `${listboxId}-option-${index}`;

  // Tutup dropdown saat klik/sentuh di luar tanpa mencuri fokus dari target klik user.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  // Pindahkan fokus ke listbox saat menu dibuka agar navigasi keyboard langsung aktif.
  useEffect(() => {
    if (open) {
      listboxRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  const openMenu = (initialIndex?: number) => {
    if (disabled || options.length === 0) return;
    const fallbackIndex = selectedIndex >= 0 ? selectedIndex : 0;
    const nextIndex = initialIndex ?? fallbackIndex;
    const clampedIndex = Math.max(0, Math.min(options.length - 1, nextIndex));
    setActiveIndex(clampedIndex);
    setOpen(true);
  };

  const closeMenu = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const commitSelection = (option: FilterDropdownOption<TValue>) => {
    onChange(option.value);
    closeMenu(true);
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (disabled) return;

    if (
      event.key === "ArrowDown" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      openMenu();
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(options.length - 1);
    }
  };

  const handleListboxKeyDown = (
    event: ReactKeyboardEvent<HTMLUListElement>,
  ) => {
    if (options.length === 0) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
        break;
      }
      case "Home": {
        event.preventDefault();
        setActiveIndex(0);
        break;
      }
      case "End": {
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        if (activeOption) {
          commitSelection(activeOption);
        }
        break;
      }
      case "Escape": {
        event.preventDefault();
        event.stopPropagation();
        closeMenu(true);
        break;
      }
      case "Tab": {
        closeMenu(false);
        break;
      }
      default:
        break;
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <label
        id={labelId}
        htmlFor={triggerId}
        className="mb-1.5 block text-xs font-medium text-primary-900"
      >
        {label}
      </label>

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-labelledby={`${labelId} ${triggerId}`}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-left text-sm transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1",
          "disabled:cursor-not-allowed disabled:opacity-60",
          open
            ? "border-primary-500 bg-neutral-0 text-primary-900 ring-2 ring-sky-100"
            : isFiltered
              ? "border-primary-500/70 bg-primary-50/75 text-primary-900 hover:border-primary-500"
              : "border-primary-100 bg-neutral-0 text-neutral-800 hover:border-sky-200 hover:bg-sky-50/40",
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selectedOption?.dotClassName ? (
            <span
              aria-hidden="true"
              className={cn(
                "h-2.5 w-2.5 shrink-0 rounded-full",
                selectedOption.dotClassName,
              )}
            />
          ) : icon ? (
            <span aria-hidden="true" className="shrink-0 text-neutral-600">
              {icon}
            </span>
          ) : null}

          <span className="truncate font-medium">
            {selectedOption ? selectedOption.label : placeholder}
          </span>

          {selectedOption?.count !== undefined ? (
            <span
              className={cn(
                "shrink-0 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums leading-none",
                isFiltered
                  ? "bg-primary-100 text-primary-900"
                  : "bg-neutral-50 text-neutral-600",
              )}
            >
              {selectedOption.count}
            </span>
          ) : null}
        </span>

        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-neutral-600 transition-transform duration-150 motion-reduce:transition-none",
            open && "rotate-180 text-primary-700",
          )}
          strokeWidth={1.8}
        />
      </button>

      {open ? (
        <ul
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={
            safeActiveIndex >= 0 ? getOptionId(safeActiveIndex) : undefined
          }
          onKeyDown={handleListboxKeyDown}
          className={cn(
            "absolute top-[calc(100%+0.375rem)] z-30 max-h-72 min-w-full overflow-y-auto rounded-2xl border border-primary-100 bg-neutral-0 p-1.5 shadow-lg focus:outline-none sm:min-w-[260px]",
            align === "right" ? "right-0" : "left-0",
            menuClassName,
          )}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === safeActiveIndex;

            return (
              <li
                key={option.value}
                id={getOptionId(index)}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commitSelection(option)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-start justify-between gap-3 rounded-xl px-3 py-2 transition-colors select-none",
                  isActive
                    ? "bg-sky-50"
                    : isSelected
                      ? "bg-primary-50/70"
                      : "bg-transparent hover:bg-sky-50/70",
                )}
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  {option.dotClassName ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
                        option.dotClassName,
                      )}
                    />
                  ) : null}

                  <div className="min-w-0">
                    <p
                      className={cn(
                        "truncate text-sm leading-snug",
                        isSelected
                          ? "font-semibold text-primary-900"
                          : "font-medium text-neutral-800",
                      )}
                    >
                      {option.label}
                    </p>
                    {option.description ? (
                      <p className="mt-0.5 text-xs leading-snug text-neutral-600">
                        {option.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 pt-0.5">
                  {option.count !== undefined ? (
                    <span className="rounded-full bg-neutral-50 px-2 py-0.5 text-xs font-medium text-neutral-600 tabular-nums leading-none">
                      {option.count}
                    </span>
                  ) : null}

                  <span className="flex h-4 w-4 items-center justify-center">
                    {isSelected ? (
                      <Check
                        aria-hidden="true"
                        className="h-4 w-4 text-primary-700"
                        strokeWidth={2.2}
                      />
                    ) : null}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}