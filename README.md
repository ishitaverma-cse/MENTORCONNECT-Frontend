# MENTORCONNECT — Frontend

A real-time, one-on-one mentorship platform that connects mentors and students in a shared learning workspace. The frontend provides role-based dashboards, mentorship session management, collaborative code editing, chat, and browser-based video calling.

**Live application:** https://mentorconnect-two.vercel.app/  
**Backend repository:** https://github.com/ishitaverma-cse/MENTORCONNECT-Backend  
**Backend service:** https://mentorconnect-bpnk.onrender.com

---

## Features

- **Authentication:** Sign up and sign in with Supabase Auth.
- **Role-based experience:** Separate Mentor and Student dashboards with protected routes.
- **Mentorship sessions:** Mentors create, schedule, start, and end sessions. Students join using a session code.
- **Shared workspace:** Mentor and student enter the same active session workspace.
- **Collaborative code editor:** Monaco Editor with real-time code and language synchronization.
- **Programming language support:** JavaScript, Python, Java, C++, C, TypeScript, HTML, CSS, and JSON.
- **Real-time chat:** Session-based messaging with chat history.
- **Video calling:** One-to-one browser video calls using WebRTC, with Socket.IO signaling.
- **Call controls:** Accept, decline, end or leave a call, and toggle microphone and camera.
- **Session context:** Workspace displays session information, participant identity, and the current user's role.
- **Responsive navigation and workspace panels:** Includes an Explorer, editor, chat panel, and draggable video panel.

## Screenshots

Screenshots are stored in [`docs/`](docs/).

### Landing page

![MENTORCONNECT landing page](docs/day-7/Day-07-Landing-Page.png)

### Authentication

| Login | Register |
|---|---|
| ![Login page](docs/day-2/Day-02-Login.png) | ![Register page](docs/day-2/Day-02-Register.png) |

### Dashboards

| Mentor dashboard | Student dashboard |
|---|---|
| ![Mentor dashboard](docs/day-5/Day-05-Mentor-Dashboard.png) | ![Student dashboard](docs/day-5/Day-05-Student-Dashboard.png) |

### Collaborative workspace

![Mentor workspace](docs/day-7/Day-07-Mentor-Workspace.png)

![Student workspace](docs/day-7/Day-07-Student-Workspace.png)

### Chat and video calling

| Chat panel | Incoming video call |
|---|---|
| ![Chat panel](docs/day-9/Day-09-Chat-Panel.png) | ![Incoming video call](docs/day-10/Day-10-Incoming-Video-Call.png) |

More video-call test screenshots are available in [`docs/day-10/`](docs/day-10/), and reliability testing screenshots are in [`docs/day-11/`](docs/day-11/).

---

## Technology stack

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| Vite 7 | Development server and production build |
| React Router | Client-side routing |
| Supabase JavaScript client | Authentication and session access |
| Socket.IO Client | Real-time workspace, chat, and WebRTC signaling |
| Monaco Editor | Code editor |
| Tailwind CSS 4 | Styling |
| Lucide React | Icons |

## Application routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Landing page; authenticated users are redirected to their role dashboard |
| `/login` | Public | Sign in |
| `/register` | Public | Create a Student or Mentor account |
| `/student` | Student | Student dashboard and joined sessions |
| `/mentor` | Mentor | Mentor dashboard and session management |
| `/workspace/:sessionId` | Authenticated Mentor or Student participant | Active collaborative workspace |
| `/unauthorized` | Public | Unauthorized-access page |

Protected routes are guarded by the authenticated user's profile role. Workspace access is also checked by the backend against the session participant and active-session status.

## Getting started

### Prerequisites

- Node.js (the project was developed and tested with Node.js 25.9.0; use a currently supported Node.js release compatible with the dependencies)
- npm
- A Supabase project
- The MENTORCONNECT backend running locally or a deployed backend URL

### 1. Clone the repository

```bash
git clone https://github.com/ishitaverma-cse/MENTORCONNECT-Frontend.git
cd MENTORCONNECT-Frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
VITE_BACKEND_URL=http://localhost:5000
```

For the deployed application, `VITE_BACKEND_URL` is configured as:

```env
VITE_BACKEND_URL=https://mentorconnect-bpnk.onrender.com
```

The Vite environment variables are embedded into the client bundle at build time. Never put a Supabase service-role key or other server secret in a `VITE_` variable.

### 4. Start the development server

```bash
npm run dev
```

Vite normally serves the application at `http://localhost:5173`.

### 5. Build for production

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Backend integration

The frontend communicates with the Express backend using the `VITE_BACKEND_URL` environment variable.

HTTP session requests are implemented in `src/services/sessionService.js`. Authenticated requests include the current Supabase access token in the `Authorization: Bearer <token>` header.

Socket.IO is initialized in `src/lib/socket.js`. The current Supabase access token is supplied in the Socket.IO handshake for backend authentication.

The frontend expects the backend to provide the session REST endpoints and Socket.IO events documented in the [backend repository](https://github.com/ishitaverma-cse/MENTORCONNECT-Backend).

## Deployment

The frontend is deployed on **Vercel**.

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

Set the following environment variables in the Vercel project settings for the relevant deployment environments:

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
| `VITE_BACKEND_URL` | Deployed backend base URL |

The repository includes [`vercel.json`](vercel.json), which rewrites application routes to `index.html`. This allows React Router routes such as `/mentor`, `/student`, and `/workspace/:sessionId` to load directly and work when the browser is refreshed.

## Project structure

```text
MENTORCONNECT-Frontend/
├── docs/                    # Project screenshots
├── public/                  # Public static assets
├── src/
│   ├── components/
│   │   ├── workspace/       # Chat panel and Monaco code editor
│   │   └── ProtectedRoute.jsx
│   ├── context/             # Authentication context
│   ├── lib/                 # Supabase and Socket.IO clients
│   ├── pages/               # Landing, auth, dashboards, workspace
│   ├── services/            # Authentication and session API services
│   ├── App.jsx              # Application routes
│   └── main.jsx             # Application entry point
├── .env.example             # Environment variable template (if maintained)
├── vercel.json              # SPA route rewrites for Vercel
├── package.json
└── vite.config.js
```

## Related repository

- [MENTORCONNECT Backend](https://github.com/ishitaverma-cse/MENTORCONNECT-Backend)

## License

No license has been specified for this repository yet.
