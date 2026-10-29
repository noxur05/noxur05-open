import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

function getUserId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("chat_user_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("chat_user_id", id);
  }
  return id;
}

export const backendApi = createApi({
  reducerPath: "backendApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.noxur05.com/api/v1",
    prepareHeaders: (headers) => {
      headers.set("Content-Type", "application/json");

      const userId = getUserId();
      if (userId) {
        headers.set("X-User-ID", userId);
      }

      return headers;
    },
  }),
  tagTypes: ["Skills"],
  endpoints: () => ({}),
});
