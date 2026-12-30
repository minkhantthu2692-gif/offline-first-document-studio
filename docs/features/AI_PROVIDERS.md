# AI Provider Requirements

## Providers
Gemini, OpenRouter, Groq, generic OpenAI-compatible endpoint. Future adapter: local/Ollama.

## Capabilities
Model discovery, chat completion, streaming, image generation, embeddings, and TTS are distinct capabilities. Do not assume every provider/model supports every capability.

## Model catalog
Fetch dynamically using provider APIs and user credentials where supported. Cache results with refresh timestamp. Provide search, filters, recent, favorites, recommended (clearly labeled heuristic), and manual model entry when discovery is unavailable. Do not treat a baked-in list as authoritative.

## Multiple keys
Allow multiple credentials per provider. Show safe labels and status. Never display full secret after entry. Failover behavior must be transparent; automatic switching between paid keys requires explicit user opt-in.

## Job snapshots
Record provider, model, endpoint identity, capability, safe parameter snapshot, prompt-template version, and credential reference used for each attempt. Do not store credential values.
