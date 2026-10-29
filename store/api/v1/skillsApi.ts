import { backendApi } from "../../backendApi";

export interface Skill {
  id: string;
  title_en: string;
  title_ru: string;
  title_tk: string;
  items: string[];
  order: number;
}

export const skillsApi = backendApi.injectEndpoints({
  endpoints: (builder) => ({
    getSkills: builder.query<Skill[], void>({
      query: () => "/skills/?all_languages=true",
      providesTags: ["Skills"],
    }),
  }),
});

export const { useGetSkillsQuery } = skillsApi;
