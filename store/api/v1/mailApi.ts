import { backendApi } from "../../backendApi";

interface ContactRequest {
  name: string;
  email: string;
  message: string;
}

interface ContactResponse {
  id: string;
}

export const mailApi = backendApi.injectEndpoints({
  endpoints: (builder) => ({
    sendContactForm: builder.mutation<ContactResponse, ContactRequest>({
      query: (body) => ({
        url: "/mails/contact/",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useSendContactFormMutation } = mailApi;
