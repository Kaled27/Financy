import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/app-layout";
import { useToken } from "@/lib/session";
import { CategoriesPage } from "@/pages/categories";
import { DashboardPage } from "@/pages/dashboard";
import { LoginPage } from "@/pages/login";
import { ProfilePage } from "@/pages/profile";
import { RegisterPage } from "@/pages/register";
import { TransactionsPage } from "@/pages/transactions";

export function App() {
  // "/" mostra o login para quem está deslogado e o dashboard para quem está logado.
  if (!useToken()) {
    return (
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/transacoes" element={<TransactionsPage />} />
        <Route path="/categorias" element={<CategoriesPage />} />
        <Route path="/perfil" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
