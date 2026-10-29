import { backendApi } from "../../backendApi";

export interface ChatResponse {
  session_id: string;
  user_id: string;
  message: string;
  response: string;
}

interface ChatRequest {
  message: string;
  session_id: string | null;
}

export function getSessionId(): string | null {
  return sessionStorage.getItem("chat_session_id");
}

export function setSessionId(id: string): void {
  sessionStorage.setItem("chat_session_id", id);
}

export function clearSession(): void {
  sessionStorage.removeItem("chat_session_id");
}

export const chatApi = backendApi.injectEndpoints({
  endpoints: (builder) => ({
    sendChatMessage: builder.mutation<ChatResponse, ChatRequest>({
      query: (body) => ({
        url: "/chat/",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useSendChatMessageMutation } = chatApi;
