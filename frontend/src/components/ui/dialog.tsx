import { X } from "lucide-react";
import { AlertDialog, Dialog as Primitive } from "radix-ui";
import type { ReactNode } from "react";
import { Button } from "./button";

const overlay = "fixed inset-0 z-40 bg-black/20";
const box =
  "fixed top-1/2 left-1/2 z-40 flex max-h-[calc(100svh-2rem)] w-[448px] max-w-[calc(100vw-2rem)] -translate-1/2 flex-col gap-6 overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 outline-none";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
};

export function Dialog({ open, onClose, title, description, children }: DialogProps) {
  return (
    <Primitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Primitive.Portal>
        <Primitive.Overlay className={overlay} />
        <Primitive.Content className={box}>
          <header className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <Primitive.Title className="text-base font-semibold">{title}</Primitive.Title>
              <Primitive.Description className="text-sm/5 text-gray-600">{description}</Primitive.Description>
            </div>
            <Primitive.Close asChild>
              <Button variant="outline" size="icon" aria-label="Fechar"><X /></Button>
            </Primitive.Close>
          </header>
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}

type ConfirmDialogProps = Omit<DialogProps, "children"> & { pending: boolean; onConfirm: () => void };

export function ConfirmDialog({ open, onClose, title, description, pending, onConfirm }: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlay} />
        <AlertDialog.Content className={box}>
          <div className="flex flex-col gap-0.5">
            <AlertDialog.Title className="text-base font-semibold">{title}</AlertDialog.Title>
            <AlertDialog.Description className="text-sm/5 break-words text-gray-600">{description}</AlertDialog.Description>
          </div>
          <div className="flex justify-end gap-3">
            <AlertDialog.Cancel asChild><Button variant="outline" size="sm">Cancelar</Button></AlertDialog.Cancel>
            <Button variant="danger" size="sm" disabled={pending} onClick={onConfirm}>Excluir</Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
