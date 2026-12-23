import { Eye, EyeClosed, Lock } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Input } from "./input";

export function PasswordInput(props: Omit<ComponentProps<typeof Input>, "type" | "icon" | "trailing">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? Eye : EyeClosed;

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      icon={Lock}
      trailing={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          className="text-gray-700"
        >
          <Icon className="size-4" />
        </button>
      }
    />
  );
}
