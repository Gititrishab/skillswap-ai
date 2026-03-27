# SkillSwap AI 🧠⚡️

### "Decentralized knowledge exchange where users trade 1 hour of their expertise for 1 hour of learning, verified by an AI Coordinator."

SkillSwap AI is an autonomous time-economy platform. It moves beyond traditional currency by allowing users to tokenize their expertise and "swap" time directly with others. No money changes hands; only skills.

---

## 🛡️ The 'Proof of Work' System
The core innovation of SkillSwap is the **AI Coordinator**. Unlike traditional platforms that rely on manual reviews, SkillSwap uses a multi-modal AI agent to:
1.  **Monitor the Chat & Video**: Tracks keywords and milestones during the swap.
2.  **Verify Deliverables**: Analyzes links (GitHub, Drive, Loom) submitted in the room.
3.  **Escrow & Release**: Automatically transfers the 1.0 hr credit from the Learner to the Expert only after it verifies a successful session.

---

## 🔥 Core Features

### 🤖 AI-Guided Sessions
A persistent **AI Sidebar** that stays active throughout the session. It provides time-stamped prompts, monitors progress, and acts as a neutral third-party moderator to ensure both parties reach their goals.

### 🎥 Real-time WebRTC Video
A built-in **'Go Live'** toggle allows for seamless, face-to-face learning. The system tracks `video_used` and `video_minutes` as cryptographic-style metadata for the swap verification.

### ⚡ Supabase Integration
Built for speed and scale. The platform uses **Supabase Realtime** for instant hire notifications, live chat updates, and secure, atomic credit balance transfers.

---

## 🏗️ Technical Architecture

-   **Frontend**: Next.js 15 (App Router, Turbopack)
-   **Backend/Database**: Supabase (PostgreSQL, Realtime, Auth, RLS)
-   **AI Intelligence**: Google Gemini API (via Vercel AI SDK)
-   **Communication**: WebRTC (P2P Signaling via Supabase)
-   **Animations**: Framer Motion & Lucide React

---

## 📂 Repository Structure (Optimized)

```bash
/src
  /app           # Next.js App Router (Layouts, Actions, APIs)
  /components    # UI Components (ChatRoom, NotificationBar, Navbar)
  /hooks         # Custom React Hooks (useNotifications, useRealtime)
  /context       # Global State (NotificationContext)
  /utils         # Helper Utilities (Supabase Client/Server)
  /types         # TypeScript Definitions
/docs            # Technical Explainers & Design Documents
/sql             # Database Schemas & Migrations (V1 to V16)
```

---

## 🛠️ Getting Started

1.  **Clone the Repo**
    ```bash
    git clone https://github.com/your-username/SkillSwapAI.git
    cd SkillSwapAI
    ```

2.  **Configure Environment**
    Create a `.env.local` file using the keys provided in `.env.example`.

3.  **Database Setup**
    Run the SQL files located in `/sql` inside your Supabase SQL Editor (starting from V1).

4.  **Launch**
    ```bash
    npm install
    npm run dev
    ```

---

## 🤝 Contributing
We welcome developers to add features like **Group Swaps**, **Screen Sharing**, or **Audio Synthesis** for the AI Coordinator. Please read `CONTRIBUTING.md` before submitting a PR.

---

### Developed by [Your Name / Brand] 🚀
"The Future of Learning is Peer-to-Peer."
