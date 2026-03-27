# Contributing to SkillSwap AI 🧠⚡️

First, thank you for showing interest in the **SkillSwap AI** project! We believe decentralized knowledge exchange is the future, and we welcome your help in making it even better.

---

## 👩‍💻 How to Contribute

1.  **Fork the repo**: Create a separate branch for your feature or bug fix.
2.  **Run Locally**: Set up your Supabase project using the Master SQL files provided.
3.  **Submit a PR**: Detailed pull requests are encouraged. Explain the "Why" and provide a quick loom or screenshot.

---

## 🚀 Future Roadmap & Suggestions

We are actively looking for contributors to help with the following features:

### 1. Group Swaps & Workshops
-   **Description**: Extend the `chat_sessions` and `swaps` model to support multiple `learner_ids`.
-   **Goal**: Allow an expert to lead a live video session with 5+ students simultaneously, collecting 0.5hr credits from each.

### 2. Live Screen Sharing
-   **Description**: Enable `getDisplayMedia` in the `ChatRoom.tsx` component.
-   **Goal**: Allow experts to share their screen (coding, design, debugging) directly within the WebRTC feed.

### 3. Audio AI Coordinator
-   **Description**: Integrate **OpenAI Whisper** (for STT) and **Play.ht** or **ElevenLabs** (for TTS).
-   **Goal**: Let the AI Coordinator "speak" prompts directly into the video room instead of only posting text bubbles.

---

## 🏗️ Technical Conventions
-   **Styles**: Use **Vanilla CSS** or **Tailwind** (if requested).
-   **Icons**: [Lucide React](https://lucide.dev/icons) is the project standard.
-   **Animations**: We use [Framer Motion](https://www.framer.com/motion/) for premium UI interactions.
-   **Safety**: All database interactions should be handled via **Next.js Server Actions** with Supabase.

---

### Questions? Join our community or open an issue! 🌍
"Skill-swapping is a win-win. Let's build it together."
