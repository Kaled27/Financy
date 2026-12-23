import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, UserRoundPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { AuthLayout, OrDivider } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useLogin } from "@/lib/auth";

const schema = z.object({
  email: z.email("Informe um e-mail válido"),
  password: z.string().min(1, "Informe a senha"),
  remember: z.boolean(),
});

export function LoginPage() {
  const login = useLogin();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: false },
  });
  const { errors } = formState;

  return (
    <AuthLayout title="Fazer login" subtitle="Entre na sua conta para continuar">
      <div className="flex flex-col gap-6">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((data) => login.mutate(data, { onError: (error) => toast.error(error.message) }))}
        >
          <Input
            label="E-mail" type="email" autoComplete="email" placeholder="mail@exemplo.com"
            icon={Mail} error={errors.email?.message} {...register("email")}
          />
          <PasswordInput
            label="Senha" autoComplete="current-password" placeholder="Digite sua senha"
            error={errors.password?.message} {...register("password")}
          />
          <div className="flex items-center justify-between">
            <Checkbox {...register("remember")}>Lembrar-me</Checkbox>
            {/* Só visual: o desafio não pede o fluxo de recuperação. */}
            <button type="button" className="text-sm/5 font-medium text-brand-base underline-offset-4 hover:underline">
              Recuperar senha
            </button>
          </div>
          <Button type="submit" className="mt-2" disabled={login.isPending}>Entrar</Button>
        </form>
        <OrDivider />
        <div className="flex flex-col gap-4 text-center">
          <p className="text-sm/5 text-gray-600">Ainda não tem uma conta?</p>
          <Button asChild variant="outline"><Link to="/cadastro"><UserRoundPlus /> Criar conta</Link></Button>
        </div>
      </div>
    </AuthLayout>
  );
}
