# Recycling Production Line Manager - AI Selection System

An AI-driven candidate evaluation dashboard designed to rank and analyze applicants for a high-volume industrial recycling plant. 

This full-stack application generates realistic candidate data, uses AI prompts to evaluate candidates across specific domain criteria (Crisis Management, Sustainability Knowledge, Team Motivation), and visualizes the results in an interactive React dashboard.

---

## Architecture & Tech Stack

* **Frontend:** React, Vite, Mantine UI (v7), Recharts, Axios
* **Backend API:** Node.js, Express, CORS
* **Database:** MySQL (Relational Schema & Views)
* **Data Pipeline:** Python (Faker library)
* **AI Integration:** Structured LLM Prompt Engineering (JSON Output enforcement)

---

## Project Structure

```text
Recycling_Selection_System/
├── database/            # MySQL schemas and Python data-seeding scripts
├── ai_prompts/          # Markdown templates for the AI evaluation criteria
├── backend/             # Express REST API and AI evaluation runner
└── frontend/            # React/Vite dashboard application
