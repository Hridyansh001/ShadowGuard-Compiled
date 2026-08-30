<div align="center">

# 🛡️ ShadowGuard

### Real-Time AI Prompt Security & Data Leakage Prevention Engine

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.x-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-MV3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

<p align="center">
  <b>ShadowGuard</b> is an end-to-end security middleware and real-time prompt interception system that detects, sanitizes, and blocks sensitive PII, financial information, and credentials before they leave the user's browser for Generative AI platforms (ChatGPT, Claude, Gemini, etc.).
</p>

[Key Features](#-key-features) • [Architecture](#-architecture) • [Project Structure](#-project-structure) • [Quick Start](#-quick-start) • [Detection Engine](#-detection-capabilities) • [API Reference](#-api-endpoints)

---

</div>

## 📌 Problem & Solution

### The Challenge
As organizations adopt Generative AI tools, employees frequently paste proprietary source code, credentials, customer PII, and financial records into LLM chat interfaces. Once transmitted, sensitive data is exposed to external model servers, third-party loggers, and potential training datasets—violating compliance regulations like **GDPR, HIPAA, and DPDP**.

### The Solution
**ShadowGuard** operates as an intelligent browser-side security layer coupled with an enterprise backend and telemetry dashboard:
1. **Intercepts** text inputs directly inside AI chat boxes in real time.
2. **Evaluates** content locally & through security classification services.
3. **Warns or Blocks** submissions containing sensitive entities.
4. **Streams** telemetry & audit events to a centralized security operations dashboard.

---

## ✨ Key Features

- **⚡ Real-Time In-DOM Prompt Monitoring**: Hooks into input fields and rich-text editors on AI platforms with negligible latency.
- **🔍 Multi-Tier Sensitive Data Detection**:
  - **PII**: Aadhaar numbers, Social Security Numbers (SSN), Email addresses, Phone numbers.
  - **Financial**: Bank Account numbers, IFSC codes, Credit/Debit card numbers (Luhn check).
  - **Secrets & Credentials**: API keys, Bearer tokens, private keys, passwords.
- **🛑 Dynamic Dual-Action Enforcement**:
  - `WARN`: Informs the user of potential risks while permitting override if authorized.
  - `BLOCK`: Actively disables submission to prevent critical data exfiltration.
- **📊 Centralized Security Analytics Dashboard**: Interactive React + Vite interface to inspect leak incident logs, risk score distributions, policy violations, and threat analytics.
- **☕ Robust Spring Boot Microservice**: High-throughput REST API for prompt sanitization, pattern matching, risk scoring, and persistent audit logging.
- **🐳 Containerized & Cloud-Ready**: Includes a production-ready Dockerfile and lightweight build configurations.

---

## 🧱 Architecture

```mermaid
flowchart TD
    subgraph Client Browser
        A[User types prompt in ChatGPT/LLM] --> B[ShadowGuard Extension Content Script]
        B --> C{Client Regex & Heuristic Engine}
        C -- Risk Detected --> D[In-DOM Warning / Block Banner]
        D -- Blocked --> E[Submission Prevented]
        D -- Allowed / Overridden --> F[Proceed to LLM]
    end

    subgraph Backend Microservice
        B -. Async Telemetry / Deep Scan .-> G[ShadowGuard Spring Boot REST API]
        G --> H[(Database & Audit Logs)]
    end

    subgraph Security Operations
        H --> I[ShadowGuard React Admin Dashboard]
        I --> J[Incident Analytics & Threat Monitoring]
    end
