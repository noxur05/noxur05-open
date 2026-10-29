# SEO Metadata — Firestore & API Reference

This document defines what the frontend expects from the backend to render dynamic SSR metadata. The backend should expose a single endpoint that returns the Firestore document as JSON.

---

## API Endpoint

```
GET /api/v1/seo/
```

Returns the full SEO metadata object. The frontend calls this server-side during page render and caches the result.

---

## Hardcoded on Frontend (NOT needed in DB)

These values are stable and don't need to be managed from the database:

| Value | Hardcoded As |
|-------|-------------|
| Site URL / canonical | `https://www.noxur05.com` |
| Metadata base | `https://www.noxur05.com` |
| Yandex verification | `579cf06cc945fa8a` |
| Favicon paths | `/favicon_io/favicon-16x16.png`, etc. |
| Manifest path | `/site.webmanifest` |
| Robots config | `index: true, follow: true` |

---

## Firestore Document

**Collection:** `settings`
**Document ID:** `seo`

This is a singleton document — only one exists for the entire site.

---

### Top-Level Fields

| Field | Firestore Type | Required | Description | Example |
|-------|---------------|----------|-------------|---------|
| `title` | `string` | Yes | Default page title shown in browser tab and search results | `"noxur05 \| Bagtiyar Rejepov"` |
| `titleTemplate` | `string` | Yes | Template for sub-page titles. `%s` is replaced with the page-specific title | `"%s \| noxur05"` |
| `description` | `string` | Yes | Meta description shown in search engine results (keep under 160 chars for best SEO) | `"Personal portfolio of noxur05, a passionate full-stack developer specializing in modern web technologies."` |
| `keywords` | `array<string>` | Yes | SEO keywords for the meta keywords tag. Include name variations, skills, and relevant terms | `["noxur05", "Bagtiyar Rejepov", "full-stack developer", "Django", "React", "Next.js"]` |
| `authorName` | `string` | Yes | Full name of the site author. Used in `<meta name="author">` | `"Bagtiyar Rejepov"` |

---

### `og` — Open Graph (map)

Controls how the site appears when shared on Facebook, LinkedIn, Discord, Telegram, etc.

| Field | Firestore Type | Required | Description | Example |
|-------|---------------|----------|-------------|---------|
| `og.title` | `string` | Yes | Title shown in social media previews. Can differ from the page title for better engagement | `"noxur05 \| Bagtiyar Rejepov - Full Stack Developer"` |
| `og.description` | `string` | Yes | Description shown in social media cards. Can be more engaging than the meta description | `"Personal portfolio of noxur05, a passionate full-stack developer specializing in modern web technologies."` |
| `og.image` | `string` | Yes | Full URL to the preview image. Recommended size: at least 1200x630px for best display | `"https://www.noxur05.com/favicon_io/android-chrome-512x512.png"` |
| `og.imageWidth` | `number` | Yes | Image width in pixels | `512` |
| `og.imageHeight` | `number` | Yes | Image height in pixels | `512` |
| `og.imageAlt` | `string` | Yes | Alt text for the OG image (accessibility + SEO) | `"noxur05 avatar - Bagtiyar Rejepov"` |

---

### `twitter` — Twitter/X Card (map)

Controls how the site appears when shared on Twitter/X.

| Field | Firestore Type | Required | Description | Example |
|-------|---------------|----------|-------------|---------|
| `twitter.card` | `string` | Yes | Card type. Use `"summary_large_image"` for a large preview or `"summary"` for a small one | `"summary_large_image"` |
| `twitter.site` | `string` | Yes | Twitter handle of the site | `"@noxur05"` |
| `twitter.creator` | `string` | Yes | Twitter handle of the content creator | `"@noxur05"` |

---

### `structuredData` — JSON-LD Schema.org (map)

Powers rich search results in Google (knowledge panels, enhanced snippets). This builds a `Person` schema.

| Field | Firestore Type | Required | Description | Example |
|-------|---------------|----------|-------------|---------|
| `structuredData.name` | `string` | Yes | Full legal name for the Person schema | `"Bagtiyar Rejepov"` |
| `structuredData.alternateNames` | `array<string>` | Yes | Other name spellings, nicknames, or aliases. Helps Google connect searches to your profile | `["noxur05", "noxur 05", "nohur05", "Bagtyyar Rejepov", "Bagtyyar Rejepow"]` |
| `structuredData.description` | `string` | Yes | Short bio for the Person schema | `"Personal portfolio of noxur05, a full-stack developer specializing in modern web technologies."` |
| `structuredData.jobTitle` | `string` | Yes | Current job title | `"Full Stack Developer"` |
| `structuredData.worksFor` | `string` | Yes | Current employer / organization name | `"Oguzhan Scientific and Technological Center"` |
| `structuredData.socialLinks` | `array<string>` | Yes | Profile URLs (GitHub, LinkedIn, etc.). Shown in Google knowledge panel as `sameAs` | `["https://github.com/noxur05", "https://www.linkedin.com/in/bagtiyar-rejepov-20a683343/"]` |
| `structuredData.knowsAbout` | `array<string>` | Yes | Skills and technologies you're proficient in | `["Python", "JavaScript", "React", "Django", "Next.js", "Web Development"]` |

---

## Full Example — Firestore Document Snapshot

This is exactly what the document at `settings/seo` should look like:

```json
{
  "title": "noxur05 | Bagtiyar Rejepov",
  "titleTemplate": "%s | noxur05",
  "description": "Personal portfolio of noxur05, a passionate full-stack developer specializing in modern web technologies.",
  "keywords": [
    "noxur05",
    "noxur 05",
    "nohur05",
    "Bagtiyar Rejepov",
    "Bagtyyar Rejepov",
    "Bagtyyar Rejepow",
    "full-stack developer",
    "web developer",
    "portfolio",
    "Django",
    "React",
    "Next.js",
    "Python",
    "JavaScript"
  ],
  "authorName": "Bagtiyar Rejepov",
  "og": {
    "title": "noxur05 | Bagtiyar Rejepov - Full Stack Developer",
    "description": "Personal portfolio of noxur05, a passionate full-stack developer specializing in modern web technologies.",
    "image": "https://www.noxur05.com/favicon_io/android-chrome-512x512.png",
    "imageWidth": 512,
    "imageHeight": 512,
    "imageAlt": "noxur05 avatar - Bagtiyar Rejepov"
  },
  "twitter": {
    "card": "summary_large_image",
    "site": "@noxur05",
    "creator": "@noxur05"
  },
  "structuredData": {
    "name": "Bagtiyar Rejepov",
    "alternateNames": [
      "noxur05",
      "noxur 05",
      "nohur05",
      "Bagtyyar Rejepov",
      "Bagtyyar Rejepow"
    ],
    "description": "Personal portfolio of noxur05, a full-stack developer specializing in modern web technologies.",
    "jobTitle": "Full Stack Developer",
    "worksFor": "Oguzhan Scientific and Technological Center",
    "socialLinks": [
      "https://github.com/noxur05",
      "https://www.linkedin.com/in/bagtiyar-rejepov-20a683343/"
    ],
    "knowsAbout": [
      "Python",
      "JavaScript",
      "React",
      "Django",
      "Next.js",
      "Web Development"
    ]
  }
}
```

---

## Expected API Response

`GET /api/v1/seo/` should return the exact same JSON structure above with a `200` status code.

The frontend will:
1. Fetch this on every page render (server-side, cached with `revalidate: 3600`)
2. Map it into Next.js `Metadata` object + JSON-LD `<script>` tag
3. Fall back to hardcoded defaults if the endpoint is unreachable
