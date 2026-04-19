# Tech Stack Overview

This document outlines the programming languages, frameworks, and database architecture used to build the Analytics Platform.

## 1. Programming Languages
- **JavaScript (ES6+)**: Used for all frontend logic, API integrations, and local state management within React.
- **Python (3.9+)**: Powers the entire backend architecture, handling complex data manipulation, secure REST endpoints, and AI integrations.
- **HTML5 & CSS3**: Core structural and styling languages for the User Interface. We rely heavily on raw vanilla CSS to construct custom glassmorphism components rather than restrictive UI libraries.

## 2. Frontend Frameworks & Libraries
- **React.js**: The core user interface framework utilizing functional components, Hooks (`useState`, `useEffect`, `useContext`), and localized routing (`react-router-dom`).
- **Axios**: Deployed for robust promise-based HTTP client operations, explicitly intercepting headers for dynamic `Bearer` token injections.
- **Lucide-React**: Supplies scalable, clean SVG icons for aesthetic structural designs.
- **React-Markdown**: Safely parses and renders Markdown text received directly from AI responses.

## 3. Backend Frameworks & Libraries
- **FastAPI**: A high-performance web framework for constructing our concurrent API endpoints and dependency parsing.
- **Pandas**: Crucial foundational tool for loading, analyzing, mapping, and aggregating user-uploaded CSV, JSON, and Excel tabular datasets securely in memory.
- **Matplotlib**: A visualization engine dynamically instructed by AI to synthesize encoded base64 graphical charts mapped entirely from pandas variables.
- **Azure AI Inference**: Integrates directly with our configured LLMs (like gpt-4o, Llama-3, etc.) securely translating plain-text context proxies via Python objects.
- **Bcrypt & PyJWT**: Provides cryptographic password hashing and JSON Web Token (JWT) standards to encrypt the API interactions comprehensively.

## 4. SQL Database Architecture
- **Engine**: **SQLite** (`sqlite:///./data.db`)
  - We use SQLite natively because it requires no separate server deployments while offering excellent file-based localized SQL persistence.
- **ORM System**: **SQLAlchemy**
  - Our codebase avoids raw SQL query writing by dynamically configuring strict ORM standard classes (`Base = declarative_base()`). We mapped relational schemas directly translating native Python objects into exact SQL constraints. 

### Database Schema Map:
- **`User` Table**: Manages multi-tenant accounts (`id`, `username`, `password_hash`).
- **`Dataset` Table**: Structurally saves every processed DataFrame with a strict `owner_id` Foreign Key tying directly to a `User`. Caches statistics, arrays of column data, encoded images, and raw rows.
- **`Comparison` Table**: Structurally logs historical AI proxy analysis results when comparing multiple relational tables simultaneously.
