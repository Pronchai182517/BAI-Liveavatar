
# Docker Deployment Guide for LiveAvatar

This guide explains how to run the LiveAvatar system (Gateway + Frontend) using Docker.

## Prerequisites
- [Docker](https://www.docker.com/) installed on your machine.
- [Docker Compose](https://docs.docker.com/compose/) (usually included with Docker Desktop).

## Configuration

1.  **Environment Variables**:
    Ensure you have a `.env` file in the `gateway/` directory with the following keys:
    ```ini
    LIVEAVATAR_API_KEY=...
    LIVEAVATAR_AVATAR_ID=...
    LIVEAVATAR_VOICE_ID=...
    GEMINI_API_KEY=...
    # Note: GOOGLE_APPLICATION_CREDENTIALS is handled via volume mount in docker-compose
    ```

2.  **Google Credentials**:
    Ensure your `google-credentials.json` file is present in the `gateway/` directory.

## Running the System

### 1. Build and Start
Run the following command in the root directory (where `docker-compose.yml` is):

```bash
docker-compose up --build
```

- `--build`: Forces a rebuild of the images (useful if you changed code).
- Remove `-d` to see logs in the terminal, or add `-d` to run in background.

### 2. Access the Application
- **Frontend**: http://localhost:3000
- **Gateway API**: http://localhost:3001

## Maintenance

- **Stop the containers**:
    ```bash
    docker-compose down
    ```

- **View logs**:
    ```bash
    docker-compose logs -f
    ```
