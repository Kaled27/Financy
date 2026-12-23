import { Popover } from "radix-ui";
import { type Ref, useId, useState } from "react";
import { DayPicker } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";
import { formatDate, fromIsoDate, toIsoDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Field, fieldBox, fieldPopover } from "./field";

type DatePickerProps = {
  label: string;
  /** AAAA-MM-DD, ou vazio. */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  ref?: Ref<HTMLButtonElement>;
};

export function DatePicker({ label, value, onChange, error, ref }: DatePickerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const selected = value ? fromIsoDate(value) : undefined;

  return (
    <Field id={id} label={label} error={error}>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          id={id}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-help` : undefined}
          className={cn(fieldBox, !value && "text-gray-400")}
        >
          {value ? formatDate(value) : "Selecione"}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={8}
            className={cn(fieldPopover, "p-3")}
          >
            <DayPicker
              mode="single"
              required
              autoFocus
              locale={ptBR}
              selected={selected}
              defaultMonth={selected}
              onSelect={(date) => {
                onChange(toIsoDate(date));
                setOpen(false);
              }}
              classNames={{
                months: "relative",
                month_caption: "flex h-8 items-center justify-center text-sm font-medium capitalize",
                nav: "absolute inset-x-0 top-0 flex justify-between",
                button_previous: "flex size-8 items-center justify-center rounded-lg hover:bg-gray-200",
                button_next: "flex size-8 items-center justify-center rounded-lg hover:bg-gray-200",
                chevron: "size-4 fill-gray-700",
                month_grid: "mt-2 border-collapse",
                weekday: "size-9 text-xs font-medium text-gray-500",
                day: "p-0 text-center text-sm",
                day_button:
                  "size-9 rounded-lg outline-none hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-brand-base",
                today: "font-bold text-brand-base",
                selected: "[&>button]:bg-brand-base [&>button]:text-white",
                outside: "text-gray-400",
              }}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </Field>
  );
}
