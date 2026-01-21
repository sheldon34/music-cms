# DJ PimPim Frontend

A high-performance React application designed for DJ PimPim, featuring a custom Music Player, Tour Dates, and Merchandise store.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install axios @auth0/auth0-react lucide-react
    ```

2.  **Environment Variables**:
    Create a `.env.local` file in the root directory (where `package.json` is) and add your Auth0 configuration (or copy from `.env.example`). This allows the frontend to communicate with your secure Spring Boot backend.

    Important: do **not** put your Auth0 **Client Secret** in the frontend (Vite will bundle it into the browser). If you need Auth0 Management API access, do it from a backend using Client Credentials.

    ```env
    # API URL (Already defaulted in code, but can be overridden)
    VITE_API_BASE_URL=https://music-0o1i.onrender.com/api

    # Auth0 Configuration (Get these from your Auth0 Dashboard)
    VITE_AUTH0_DOMAIN=your-dev-domain.us.auth0.com
    VITE_AUTH0_CLIENT_ID=your-client-id
    # Audience should be your backend API identifier
    VITE_AUTH0_AUDIENCE=https://music-app/api
    ```

3.  **Run**:
    ```bash
    npm run dev
    ```

## Features

*   **Mustard & Dark Theme**: Custom `tailwind.config` setup.
*   **Sticky Player**: Plays YouTube/Spotify links passed from the backend in `TrackDto.storageUrl` without leaving the page.
*   **Auth0**: Admin/User login integration. Tokens are automatically attached to Axios requests via `services/api.ts`.
*   **Responsiveness**: Mobile-first design.
