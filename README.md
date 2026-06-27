This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
# SecondBrain AI — Premium RAG Knowledge SaaS
## Getting Started
SecondBrain AI is a high-performance, recruiter-grade **Retrieval-Augmented Generation (RAG)** SaaS platform that allows users to securely upload, index, and query their files (PDF, TXT, MD) using semantic vector search.
First, run the development server:
Designed with the **"Aether Space"** frosted glassmorphism visual system, the application uses **Next.js (App Router)**, **TypeScript**, **Tailwind CSS (v4)**, and **Supabase (PostgreSQL with `pgvector` & Auth)**, powered by the **Google Gemini 2.5 Flash** model.
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
---
## 🌟 Key Features
### 🔐 User Authentication & Document Privacy
*   **Secure Authentication:** User sign-up and sign-in pages powered by Supabase Auth with validation, error states, and automatic route guarding.
*   **Row Level Security (RLS):** True multi-tenant privacy. Every uploaded document is associated with the owner's `user_id`. RLS policies ensure users can only view, manage, and query their own files.
*   **JWT Authorized API Routes:** All backend endpoints (`api/upload`, `api/chat`, `api/stats`) intercept request headers, verify JWT Bearer tokens, and scope database operations to the authenticated user.
### 🧠 Semantic Vector RAG Pipeline
*   **Futuristic Drag-and-Drop Zone:** Beautiful uploader widget featuring glowing drag-active borders, an animated uploading wave SVG representation, and status toasts.
*   **Automatic Chunking:** Segments documents into overlapping chunks to preserve semantic context at boundaries.
*   **Gemini Embeddings:** Generates 768-dimension vector coordinates using Gemini's stable embedding model.
*   **PGVector Storage:** Saves chunks and vectors inside Supabase using fast HNSW indexing.
*   **Cosine Similarity RPC:** Custom database function executing cosine-distance matching to retrieve context.
*   **Source Citations:** AI chat responses include an interactive drawer displaying retrieved context snippets alongside their exact similarity match percentages.
---
## 🛠️ Tech Stack
*   **Frontend:** Next.js (App Router), React, Tailwind CSS (v4), TypeScript, Lucide React
*   **Backend:** Next.js Route Handlers (API), Node.js
*   **Database:** Supabase (PostgreSQL), `pgvector` extension for vector similarity matching
*   **AI Integration:** `@google/genai` (Google Gemini SDK) for content generation and embeddings
*   **PDF Processing:** `pdf-parse`
---
## 🏗️ System Architecture Flowchart
```
[User Document (PDF/TXT/MD)]
           │
           ▼
[1. Text Sanitization & Chunking] (Strips null bytes & creates overlapping segments)
           │
           ▼
[2. Gemini Embedding API] (Generates 768-dimensional coordinate vectors)
           │
           ▼
[3. Supabase PGVector DB] (Stores chunks securely with RLS isolated by user_id)
           │
           ▼
[4. Semantic Chat Query] ──► [Cosine Similarity Match] ──► [Augmented Prompt] ──► [Gemini 2.5 Flash] ──► [RAG Chat Output]
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
---
You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.
## 🚀 Getting Started
This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.
### Prerequisites
*   Node.js (v18+)
*   A free [Supabase Console](https://supabase.com) account
*   A [Google AI Studio](https://aistudio.google.com/) API Key
## Learn More
### Local Installation
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/ai-second-brain.git
    cd ai-second-brain
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Configure Environment Variables:**
    Create a `.env.local` file in the root folder and add your credentials:
    ```env
    # Supabase Configuration
    NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
    SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
To learn more about Next.js, take a look at the following resources:
    # Gemini API Configuration
    GEMINI_API_KEY=your-google-gemini-api-key
    ```
- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
4.  **Run Database Migrations:**
    *   Go to your **Supabase Dashboard** -> **SQL Editor**.
    *   Create a new query and run the base schema inside `schema.sql`.
    *   Create another query and run the migrations inside `auth_migration.sql` to add user columns, set RLS policies, and upgrade the RAG RPC matching function.
You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
5.  **Start the development server:**
    ```bash
    npm run dev
    ```
    Access the app at [http://localhost:3000](http://localhost:3000).
## Deploy on Vercel
---
The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.
## 🌐 Deployment to Vercel
Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
1.  Connect your GitHub repository to **Vercel**.
2.  Import the repository and add the environment variables from your `.env.local` file in the project settings.
3.  Click **Deploy**.
4.  **Important:** Navigate to your **Supabase Dashboard** -> **Authentication** -> **URL Configuration**, set the **Site URL** to your Vercel URL, and add your Vercel URL with wildcards (`https://your-vercel-url.vercel.app/*`) under **Redirect URLs**.
