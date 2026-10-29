# Frontend Migration: EmailJS → Backend API

## What Changed

- Contact form emails are now saved to the database via the backend API instead of EmailJS.
- `user_id` moved from request body to `X-User-Id` header for **both chat and mails**. This links anonymous users across features.

## X-User-Id Header

Both endpoints now require the same `X-User-Id` header:

```
X-User-Id: <uuid>
```

The frontend should generate a UUID once (e.g. on first visit), store it in localStorage, and send it with every request. This is the same ID already used for chat.

**Breaking change for chat:** `user_id` is no longer in the request body — move it to the `X-User-Id` header.

## New Endpoint

```
POST /api/v1/mails/contact/
```

### Headers

```
Content-Type: application/json
X-User-Id: <uuid>
```

### Request Body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "Hello, I'd like to work together.",
  "subject": "Portfolio Contact Form"  // optional, defaults to "Portfolio Contact Form"
}
```

### Response

```json
// 201 Created
{ "id": "firestore_document_id" }

// 400 Bad Request
{ "error": "X-User-Id header is required" }
// or validation errors
{ "name": ["This field is required."] }
```

## Updated Chat Endpoint

```
POST /api/v1/chat/
```

### Before

```json
{ "user_id": "uuid", "message": "hello", "session_id": null }
```

### After

```
Header:  X-User-Id: <uuid>
Body:    { "message": "hello", "session_id": null }
```

## Frontend Changes

### 1. Remove EmailJS

```bash
npm uninstall emailjs-com
```

Delete `lib/emailjs.ts`.

### 2. Update `components/sections/Contact.tsx`

Replace the `handleSubmit` logic:

```typescript
const res = await fetch(`${API_BASE_URL}/api/v1/mails/contact/`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-User-Id": getUserId(), // same UUID used for chat
  },
  body: JSON.stringify({
    name: formData.name,
    email: formData.email,
    message: formData.message,
  }),
});

if (res.ok) {
  setSubmitStatus("success");
  setFormData({ name: "", email: "", message: "" });
} else {
  setSubmitStatus("error");
}
```

### 3. Update chat API calls

Move `user_id` from body to header:

```typescript
// Before
fetch(`${API_BASE_URL}/api/v1/chat/`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ user_id: id, message, session_id }),
});

// After
fetch(`${API_BASE_URL}/api/v1/chat/`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-User-Id": id,
  },
  body: JSON.stringify({ message, session_id }),
});
```

### 4. Remove unused imports

- `sendEmail` from `lib/emailjs.ts`
- `getEmailTimestamp` from `lib/datetime.ts` (if only used here)

### 5. Remove EmailJS env vars

```
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
NEXT_PUBLIC_EMAILJS_SERVICE_ID
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
NEXT_PUBLIC_EMAILJS_ENTRANCE_TEMPLATE_ID
```

## Skills Endpoint

```
GET /api/v1/skills/
```

Public endpoint, no authentication required.

### Language Resolution

The title is resolved via the `Accept-Language` header:

```
Accept-Language: ru
```

Supported: `en`, `ru`, `tk` (defaults to `en`).

### Query Params

| Param | Description |
|-------|-------------|
| `all_languages=true` | Return `title_en`, `title_ru`, `title_tk` instead of a single `title` |

### Response (default)

```json
[
  {
    "id": "abc123",
    "title": "Frontend",
    "items": ["React", "TypeScript", "Next.js"],
    "order": 1
  }
]
```

### Response (`?all_languages=true`)

```json
[
  {
    "id": "abc123",
    "title_en": "Frontend",
    "title_ru": "Фронтенд",
    "title_tk": "Frontend",
    "items": ["React", "TypeScript", "Next.js"],
    "order": 1
  }
]
```

### Frontend Usage

```typescript
const res = await fetch(`${API_BASE_URL}/api/v1/skills/`, {
  headers: {
    "Accept-Language": locale, // "en" | "ru" | "tk"
  },
});
const skills = await res.json();
```

## Firestore Schema

```
mails/{auto_id}
  ├── user_id: string        ← same as chat_users/{user_id}
  ├── sender_name: string
  ├── sender_email: string
  ├── subject: string
  ├── message: string
  ├── created_at: string
  ├── updated_at: string
  ├── created_by: string
```
