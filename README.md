# 🎓 CampusStudy — University Peer Study Platform & Collaborative Learning Hub

**CampusStudy** is a dedicated front-end web application engineered for university students to organize peer study groups, participate in synchronized virtual study rooms (Pomodoro timers, shared notes, and live chat), and exchange curated academic course resources.

Live Demo: [campus-study-olive.vercel.app](https://campus-study-olive.vercel.app/)

---

## 📸 Screenshots

### Landing Page
![CampusStudy Landing Page](./docs/screenshots/landing-hero.jpg)

### Student Sign In (with One-Click Demo Credentials)
![CampusStudy Login Screen](./docs/screenshots/login-screen.jpg)

### Academic Resource Vault
![CampusStudy Academic Resource Vault](./docs/screenshots/resource-vault-top.jpg)

![CampusStudy Resource Cards & Footer](./docs/screenshots/resource-vault-footer.jpg)

### Student Dashboard & Study Group Creation
![CampusStudy Student Dashboard](./docs/screenshots/student-dashboard.jpg)

![CampusStudy Create New Study Group Modal](./docs/screenshots/create-study-group-modal.jpg)

### Live Virtual Study Room (Pomodoro Timer & Chat)
![CampusStudy Study Room Workspace](./docs/screenshots/study-room-workspace.jpg)

![CampusStudy Active Pomodoro Timer & Chat](./docs/screenshots/study-room-active-timer.jpg)

---

## 🌟 Key Application Features

### 1. 🚀 Interactive Landing Page (`/`)
* **Hero Platform Overview**: Dynamic headline, live active student pill, and quick entry points.
* **Platform Pillars**: Virtual live study rooms, campus course study groups, and academic resource vault.
* **Live Stats Ticker**: Real-time counter of active students, study hours, and universities connected.
* **Instant Group Discovery**: Subject filtering across Computer Science, Mathematics, Natural Sciences, Business, and Medicine.

### 2. 📊 Student Academic Dashboard (`/dashboard`)
* **Student Welcome Header**: Profile details, major, and university affiliation.
* **Core Metrics Grid**:
  * 👥 *Enrolled Study Groups (Active count & disciplines)*
  * 📅 *Upcoming Sessions Scheduled Today*
  * 📚 *Vault Academic Resources*
  * 🔴 *Live Study Rooms Online*
* **Interactive Groups Workspace**:
  * **"My Groups"** vs **"All Campus Groups"** tab toggle.
  * Real-time search by course code (e.g. `CS-189`, `MATH-54`) or topic tags.
  * 1-Click **Join / Leave Group** actions.
  * 1-Click **"Enter Room"** navigation into live study spaces.
* **"Create Study Group" Modal**: Complete form with validation (Course code, title, subject, schedule, capacity, and custom card gradient theme).
* **Weekly Focus Schedule**: Timeline of upcoming study sessions with immediate join triggers.

### 3. ⏱️ Interactive Study Room Detail View (`/room/:id`)
* **Room Header**: Course badge, active participants count, host information, and 1-click invite link copier.
* **Built-in Pomodoro Focus Timer**:
  * 25m Focus / 5m Short Break / 15m Long Break intervals.
  * Start, Pause, and Reset controls with an animated circular SVG progress ring.
  * Synthesized audio bell chime notifications (Web Audio API).
  * Session completion tally tracker.
* **Live Room Discussion & Chat**:
  * Real-time message thread with timestamps, sender avatars, and syntax-highlighted code snippet mode.
  * Simulated peer interaction engine for interactive testing.
* **Collaborative Shared Notes Pad**:
  * Markdown-enabled study notes editor with quick formatting toolbar (`Heading`, `Checklist`, `Code Block`).
  * Auto-save status indicators and **Markdown (.md) File Export**.
* **Room Document Vault & Peer Roster**:
  * Course-specific document sharing with preview and download triggers.
  * Peer list with mic/video status indicators.

### 4. 📚 Academic Resource Vault (`/resources`)
* Centralized course material hub filtered by category (Lecture Slides, Cheatsheets, Past Exams, Summary Notes).
* Document preview modal and verified file download triggers.
* "Share Study Material" form to upload new course materials into the vault.

---

## 🏗️ Architecture & Component Hierarchy

```text
CampusStudy/
├── public/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Modal.tsx             # Accessible animated modal dialog
│   │   │   └── Toast.tsx             # Notification toast container & alerts
│   │   ├── dashboard/
│   │   │   ├── CreateGroupModal.tsx  # Form to create and seed study groups
│   │   │   ├── GroupCard.tsx         # Study group display card with join/enter actions
│   │   │   └── ScheduleWidget.tsx    # Weekly session schedule widget
│   │   ├── layout/
│   │   │   ├── Navbar.tsx            # Responsive glassmorphic navbar & theme toggle
│   │   │   └── Footer.tsx            # Academic integrity footer & navigation links
│   │   └── room/
│   │       ├── CollaborativeNotes.tsx # Shared Markdown notes pad with export
│   │       ├── ParticipantList.tsx   # Peer roster with status indicators
│   │       ├── PomodoroTimer.tsx     # Circular SVG timer with Web Audio API chime
│   │       ├── RoomChat.tsx          # Real-time discussion feed with code snippet mode
│   │       └── RoomResources.tsx     # Room-specific lecture slides & past exam downloads
│   ├── context/
│   │   ├── StudyContext.tsx          # Global reactive state for groups, user, and resources
│   │   └── ToastContext.tsx          # Feedback notifications context
│   ├── pages/
│   │   ├── LandingPage.tsx           # Entry platform overview & discovery
│   │   ├── DashboardPage.tsx         # Student hub, group management & metrics
│   │   ├── RoomDetailPage.tsx        # Multi-tool collaborative study room workspace
│   │   └── ResourcesPage.tsx         # Searchable academic resource vault
│   ├── services/
│   │   ├── mockData.ts               # Pre-seeded university course data
│   │   └── storageService.ts         # Supabase-ready local persistence data layer
│   ├── styles/
│   │   └── index.css                 # Glassmorphic CSS design system with dark/light themes
│   ├── types/
│   │   └── index.ts                  # TypeScript models matching Supabase schema
│   ├── App.tsx                       # React Router configuration
│   └── main.tsx                      # Vite React entrypoint
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🎨 Design System & Aesthetics
* **Theme Support**: Seamless toggle between Modern Dark Mode (Deep Slate `#0b0f19` / Navy `#111827`) and Clean Light Mode.
* **Glassmorphism**: Multi-layered backdrop blurs (`backdrop-filter: blur(16px)`), subtle borders, glowing active states, and custom gradient accents (Indigo, Electric Cyan, Emerald, Amber).
* **Typography**: Clean hierarchy with *Plus Jakarta Sans* and *JetBrains Mono* for code/timers.
* **Responsiveness**: Fully fluid layout optimized for mobile screens, tablets, and wide desktop displays.

---

## 🗄️ Future Supabase Integration Blueprint
The data access layer (`src/services/storageService.ts`) and TypeScript definitions (`src/types/index.ts`) are structured to map directly to Supabase PostgreSQL tables:
- `profiles` → `User`
- `study_groups` → `StudyGroup`
- `room_messages` → `ChatMessage`
- `study_notes` → `StudyNote`
- `resources` → `ResourceItem`
- `study_sessions` → `ScheduledSession`

Replacing the `StorageService` functions with `@supabase/supabase-js` database calls will enable full multi-user production synchronization without modifying UI components.

---

## 🚀 Local Setup & Installation Instructions

### Prerequisites
* **Node.js** (v18.0 or higher)
* **npm** (v9.0 or higher)

### Step 1: Clone & Navigate to Project Directory
```bash
git clone https://github.com/muzzammilmr790-cmd/CampusStudy.git
cd CampusStudy
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Run the Development Server
```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

### Step 4: Build for Production
```bash
npm run build
```
