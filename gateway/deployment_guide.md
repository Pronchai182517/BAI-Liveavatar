# Production Deployment Guide for LiveAvatar Gateway

This guide explains how to deploy the LiveAvatar Gateway to a production environment.

## 1. Prerequisites
Ensure your server has:
- **Node.js** (v18 or higher recommended)
- **npm** (installed with Node.js)

## 2. Prepare the Code
On your server (or locally before uploading):

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Build the Project**:
    Compiles the TypeScript code in `src/` to JavaScript in `dist/`.
    ```bash
    npm run build
    ```
    *Output should be in the `dist/` folder.*

## 3. Environment Configuration
The application requires environment variables to function.

1.  Create a `.env` file in the root directory (same level as `package.json`).
2.  Copy the contents from `env.example` or your local `.env`.
3.  Ensure the following variables are set:
    ```ini
    LIVEAVATAR_API_KEY=your_key
    LIVEAVATAR_AVATAR_ID=your_avatar_id
    LIVEAVATAR_VOICE_ID=your_voice_id
    GEMINI_API_KEY=your_gemini_key
    GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/google-credentials.json
    PORT=3001
    ```
    > **Important**: For `GOOGLE_APPLICATION_CREDENTIALS`, ensure the JSON file exists at the specified path on the **production server**.

## 4. Running the Application

### Option A: Basic Run (Testing)
To simply run the production build:
```bash
npm start
```
*This runs `node dist/server.js`.*

### Option B: Using PM2 (Recommended for Production)
PM2 is a process manager that keeps your app alive forever and reloads it without downtime.

1.  **Install PM2** (globally):
    ```bash
    npm install -g pm2
    ```

2.  **Start the Application**:
    ```bash
    pm2 start dist/server.js --name "liveavatar-gateway"
    ```

3.  **View Logs**:
    ```bash
    pm2 logs liveavatar-gateway
    ```

4.  **Configure Startup Script** (so it restarts on server reboot):
    ```bash
    pm2 startup
    pm2 save
    ```

## 5. Verification
- The server should be running on `http://localhost:3001` (or your specified port).
- You can test it by sending a request to the health check or chat endpoint.
