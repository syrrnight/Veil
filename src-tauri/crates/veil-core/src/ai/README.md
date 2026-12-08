# Veil AI

Veil has two AI modes:

- **Local AI** uses [Ollama](https://ollama.com) on `127.0.0.1:11434` and downloads
  `qwen2.5:0.5b` from the Ollama model library. Prompts and results stay on the
  device. The user installs Ollama, then starts the model download from Veil's
  AI settings.
- **Custom service** connects to a user-configured OpenAI-compatible endpoint.
  The user supplies its URL, model, and optional credentials.

AI request contexts are typed, bounded summaries. They do not grant the model
filesystem or operation capabilities. Model output is presented as inert text;
native actions still require the user's explicit interaction.

The local API client disables proxies and accepts only Ollama's loopback
endpoint. The model pull stream has bounded event sizes and never sends Veil
installation identifiers. Custom-provider credentials are redacted from
diagnostics and are not shared with the local AI path.
