import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "../utils/api";

interface Profile {
  id: string;
  name: string;
  age: number;
  bio: string;
  photos: string[];
}

export const useProfiles = () => {
  return useQuery({
    queryKey: ["profiles"],
    queryFn: async (): Promise<Profile[]> => {
      return apiRequest("/discovery/profiles");
    },
  });
};

export const useMatches = () => {
  return useQuery({
    queryKey: ["matches"],
    queryFn: async (): Promise<Profile[]> => {
      return apiRequest("/discovery/matches");
    },
  });
};
