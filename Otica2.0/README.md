# Otica App

Project scaffolded by Antigravity.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
   *(I started this process for you)*

2. Run development server:
   ```bash
   npm run dev
   ```

## Architecture Changes
- **Project Structure**: Converted to standard Vite + React structure (`src/` folder, `vite.config.js`).
- **Missing API**: Created a mock implementation of `base44Client` in `src/api/base44Client.js` that persists data to browser `localStorage`.
- **Missing UI**: Recreated necessary Shadcn UI components in `src/components/ui`.
- **File Extensions**: Renamed components and pages to `.jsx`.

## Notes
- The "Login" is mocked. `base44.auth.me()` returns a dummy admin user.
- Data is safe in your browser's LocalStorage but will not sync to a real backend until `src/api/base44Client.js` is replaced with a real implementation.
