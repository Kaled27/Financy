import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gql } from "graphql-request";
import { request } from "./graphql";
import { clearToken, saveToken, useToken } from "./session";

export type User = { id: string; name: string; email: string };
type AuthPayload = { token: string; user: User };

const ME = gql`query Me { me { id name email } }`;
const LOGIN = gql`
  mutation Login($input: LoginInput!) { login(input: $input) { token user { id name email } } }
`;
const REGISTER = gql`
  mutation Register($input: RegisterInput!) { register(input: $input) { token user { id name email } } }
`;

export function useMe() {
  const token = useToken();
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => (await request<{ me: User }>(ME)).me,
    enabled: Boolean(token),
  });
}

function useStartSession() {
  const queryClient = useQueryClient();
  return ({ token, user }: AuthPayload, remember: boolean) => {
    // Nada do usuário anterior pode sobrar no cache.
    queryClient.clear();
    queryClient.setQueryData(["me"], user);
    saveToken(token, remember);
  };
}

export function useLogin() {
  const start = useStartSession();
  return useMutation({
    mutationFn: async ({ remember, ...input }: { email: string; password: string; remember: boolean }) => {
      const { login } = await request<{ login: AuthPayload }>(LOGIN, { input });
      start(login, remember);
    },
  });
}

export function useRegister() {
  const start = useStartSession();
  return useMutation({
    mutationFn: async (input: { name: string; email: string; password: string }) => {
      const { register } = await request<{ register: AuthPayload }>(REGISTER, { input });
      start(register, false);
    },
  });
}

const UPDATE_PROFILE = gql`mutation UpdateProfile($name: String!) { updateProfile(name: $name) { id name email } }`;

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) =>
      (await request<{ updateProfile: User }>(UPDATE_PROFILE, { name })).updateProfile,
    onSuccess: (user) => queryClient.setQueryData(["me"], user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return () => {
    clearToken();
    queryClient.clear();
  };
}
