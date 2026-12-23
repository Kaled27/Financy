import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, Mail, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { AuthLayout, OrDivider } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useRegister } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(1, "Informe seu nome"),
  email: z.email("Informe um e-mail válido"),
  password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres"),
});

export function RegisterPage() {
  const signUp = useRegister();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { errors } = formState;

  return (
    <AuthLayout title="Criar conta" subtitle="Comece a controlar suas finanças ainda hoje">
      <div className="flex flex-col gap-6">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((data) => signUp.mutate(data, { onError: (error) => toast.error(error.message) }))}
        >
          <Input
            label="Nome completo" autoComplete="name" placeholder="Seu nome completo"
            icon={UserRound} error={errors.name?.message} {...register("name")}
          />
          <Input
            label="E-mail" type="email" autoComplete="email" placeholder="mail@exemplo.com"
            icon={Mail} error={errors.email?.message} {...register("email")}
          />
          <PasswordInput
            label="Senha" autoComplete="new-password" placeholder="Digite sua senha"
            hint="A senha deve ter no mínimo 8 caracteres"
            error={errors.password?.message} {...register("password")}
          />
          <Button type="submit" className="mt-2" disabled={signUp.isPending}>Cadastrar</Button>
        </form>
        <OrDivider />
        <div className="flex flex-col gap-4 text-center">
          <p className="text-sm/5 text-gray-600">Já tem uma conta?</p>
          <Button asChild variant="outline"><Link to="/"><LogIn /> Fazer login</Link></Button>
        </div>
      </div>
    </AuthLayout>
  );
}
