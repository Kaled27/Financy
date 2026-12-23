import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { Select as Primitive } from "radix-ui";
import { type Ref, useId } from "react";
import { cn } from "@/lib/utils";
import { Field, fieldBox, fieldPopover } from "./field";

type SelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
  error?: string;
  ref?: Ref<HTMLButtonElement>;
};

export function Select({ label, value, onChange, options, placeholder = "Selecione", hint, error, ref }: SelectProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Primitive.Root value={value} onValueChange={onChange}>
        <Primitive.Trigger
          id={id}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-help` : undefined}
          className={cn(fieldBox, "group/trigger justify-between text-left data-placeholder:text-gray-400")}
        >
          <span className="truncate leading-6">
            <Primitive.Value placeholder={placeholder} />
          </span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-gray-700 group-data-[state=open]/trigger:hidden" />
          <ChevronUp aria-hidden className="hidden size-4 shrink-0 text-gray-700 group-data-[state=open]/trigger:block" />
        </Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content
            position="popper"
            sideOffset={8}
            className={cn(fieldPopover, "max-h-72 w-(--radix-select-trigger-width) overflow-hidden")}
          >
            <Primitive.Viewport className="py-1.5">
              {options.map((option) => (
                <Primitive.Item
                  key={option.value}
                  value={option.value}
                  className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-base/[18px] text-gray-800 outline-none data-highlighted:bg-gray-100 data-[state=checked]:font-medium"
                >
                  <Primitive.ItemText>{option.label}</Primitive.ItemText>
                  <Primitive.ItemIndicator>
                    <Check aria-hidden className="size-5 text-success" />
                  </Primitive.ItemIndicator>
                </Primitive.Item>
              ))}
            </Primitive.Viewport>
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </Field>
  );
}
