import { zodResolver } from "@hookform/resolvers/zod";
import { LogOut, Mail, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { QueryMessage } from "@/components/query-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type User, useLogout, useMe, useUpdateProfile } from "@/lib/auth";
import { initials } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(1, "Informe seu nome").max(120, "Use até 120 caracteres"),
});

export function ProfilePage() {
  const me = useMe();
  return (
    <section className="mx-auto flex w-[448px] flex-col gap-8 rounded-xl border border-gray-200 bg-white p-8">
      {me.data ? <ProfileForm user={me.data} /> : <QueryMessage query={me} empty="" />}
    </section>
  );
}

function ProfileForm({ user }: { user: User }) {
  const update = useUpdateProfile();
  const logout = useLogout();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user.name },
  });

  return (
    <>
      <header className="flex flex-col items-center gap-6 border-b border-gray-200 pb-8">
        <span className="flex size-16 items-center justify-center rounded-full bg-gray-300 text-2xl font-medium">
          {initials(user.name)}
        </span>
        <div className="flex w-full flex-col gap-0.5 text-center break-words">
          <h1 className="text-xl/7 font-semibold">{user.name}</h1>
          <p className="text-base text-gray-500">{user.email}</p>
        </div>
      </header>
      <form
        noValidate
        className="flex flex-col gap-8"
        onSubmit={handleSubmit(({ name }) =>
          update.mutate(name, {
            onSuccess: () => toast.success("Perfil atualizado."),
            onError: (error) => toast.error(error.message),
          }),
        )}
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nome completo" autoComplete="name" placeholder="Seu nome completo"
            icon={UserRound} error={formState.errors.name?.message} {...register("name")}
          />
          <Input label="E-mail" icon={Mail} value={user.email} disabled readOnly hint="O e-mail não pode ser alterado" />
        </div>
        <div className="flex flex-col gap-4">
          <Button type="submit" disabled={update.isPending}>Salvar alterações</Button>
          <Button variant="outline" onClick={logout}><LogOut className="text-danger" /> Sair da conta</Button>
        </div>
      </form>
    </>
  );
}
