# Task: BYOK AI Provider Infrastructure

Implement capability-based provider abstractions and secure credential references.

Requirements:
- Gemini, OpenRouter, Groq, generic OpenAI-compatible adapter.
- Dynamic model discovery and cache; manual model entry fallback.
- Multiple keys per provider, OS secure storage, safe labels.
- Capability detection for chat/streaming/image/embedding/TTS.
- Error classification: 401, 403, 429, 5xx, timeout, invalid request, quota.
- Snapshot provider/model/config per job attempt.
- User consent before remote document upload.
- Mocked integration tests; never use real keys in tests.
- Update docs and stop for commit/push approval.
