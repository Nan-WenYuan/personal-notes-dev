import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

export function ProjectStatusSelect({
  value,
  options,
  disabled,
  saving,
  label,
  onChange,
}: {
  value: string;
  options: Record<string, string>;
  disabled: boolean;
  saving: boolean;
  label: string;
  onChange: (value: string) => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const close = () => setPosition(null);
  function open() {
    if (disabled || !trigger.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const height = Object.keys(options).length * 24 + 2;
    setPosition({
      left: rect.left,
      top:
        rect.bottom + height + 3 > window.innerHeight
          ? Math.max(0, rect.top - height - 3)
          : rect.bottom + 3,
    });
  }
  useEffect(() => {
    if (!position) return;
    menu.current
      ?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
      ?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (
        e.target instanceof Node &&
        !menu.current?.contains(e.target) &&
        !trigger.current?.contains(e.target)
      )
        close();
    };
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [position]);
  useEffect(() => {
    if (disabled) close();
  }, [disabled]);
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className={`project-status project-status-trigger ${value}`}
        disabled={disabled}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={!!position}
        aria-busy={saving}
        onClick={(e) => {
          e.stopPropagation();
          if (position) close();
          else open();
        }}
        onDoubleClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            open();
          }
        }}
      >
        <span>{saving ? "保存中" : options[value]}</span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      {position &&
        createPortal(
          <div
            ref={menu}
            role="listbox"
            aria-label={label}
            className="project-status-compact-menu"
            style={position}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            onBlur={(e) => {
              if (
                !e.currentTarget.contains(e.relatedTarget as Node) &&
                e.relatedTarget !== trigger.current
              )
                close();
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape" || e.key === "Tab") {
                if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                }
                close();
                trigger.current?.focus({ preventScroll: true });
                return;
              }
              const items = [
                ...(menu.current?.querySelectorAll<HTMLButtonElement>("button") ?? []),
              ];
              const index = items.indexOf(document.activeElement as HTMLButtonElement);
              const next =
                e.key === "ArrowDown"
                  ? (index + 1) % items.length
                  : e.key === "ArrowUp"
                    ? (index + items.length - 1) % items.length
                    : e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? items.length - 1
                        : -1;
              if (next >= 0) {
                e.preventDefault();
                items[next].focus({ preventScroll: true });
              }
            }}
          >
            {Object.entries(options).map(([key, text]) => (
              <button
                type="button"
                role="option"
                key={key}
                aria-selected={value === key}
                tabIndex={value === key ? 0 : -1}
                onClick={() => {
                  close();
                  trigger.current?.focus({ preventScroll: true });
                  onChange(key);
                }}
              >
                <span>{text}</span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
