# Mitra AI – Multilingual Personal Voice Assistant

Mitra AI is a production-ready, multilingual personal voice assistant built with React, Fastify, PostgreSQL, and Google Gemini API.

## Features
- **Multilingual**: Supports English, Hindi, and Marathi natively.
- **Voice Input/Output**: Speak to Mitra, and Mitra speaks back using native browser STT and TTS.
- **Persistent Memory**: Mitra learns about you during conversations and recalls this information later.
- **Modern UI**: Built with React, Tailwind CSS, and Lucide React icons with smooth animations and Dark Mode support.

## Architecture
- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Node.js, Fastify, bcrypt, jsonwebtoken
- **Database**: PostgreSQL
- **AI**: Google Gemini (`gemini-2.5-flash`)

## Setup Instructions

### 1. Database Setup
1. Make sure you have PostgreSQL installed and running on `localhost:5432`.
2. Create a database named `mitra_ai`.
   ```bash
   createdb mitra_ai -U postgres
   ```
3. Initialize the schema and seed the test user:
   ```bash
   psql -U postgres -d mitra_ai -f database/schema.sql
   psql -U postgres -d mitra_ai -f database/seed.sql
   ```

### 2. Backend Setup
1. Navigate to the `backend` directory.
2. Ensure you have copied `.env.example` to `.env` and added your **Gemini API Key**.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
1. Navigate to the `frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
The frontend will run on `http://localhost:5173`.

## Usage
- Open `http://localhost:5173` in your browser.
- Type in the chat or press the microphone icon to speak.
- Go to the **Memory** tab to view what Mitra has learned about you.
- Go to **Settings** to change your preferred language or toggle Dark Mode.
