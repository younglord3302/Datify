import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "../utils/api";

export const useLogin = () => {
  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      return apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: async ({
      email,
      password,
      name,
    }: {
      email: string;
      password: string;
      name: string;
    }) => {
      return apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      });
    },
  });
};
