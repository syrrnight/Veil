//! Local Ollama integration for Veil's no-key AI mode.
//!
//! Model inference and downloads stay on loopback. The app does not send AI
//! prompts, device metadata, or installation identifiers to a Veil server.
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tokio::sync::watch;

use super::{prompt::system_prompt, AiConfiguration, AiDelta, AiError, AiRequest, AiUsage};

pub const LOCAL_AI_MODEL: &str = "qwen2.5:0.5b";
const OLLAMA: &str = "http://127.0.0.1:11434";
const MAX_RESPONSE_BYTES: usize = 256 * 1024;
const MAX_PROGRESS_EVENT_BYTES: usize = 16 * 1024;
const MAX_TAGS_RESPONSE_BYTES: usize = 1024 * 1024;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalAiStatus {
    pub runtime_available: bool,
    pub model_installed: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AiModelInstallProgress {
    pub status: String,
    pub completed: Option<u64>,
    pub total: Option<u64>,
}

fn client(timeout: Duration) -> Result<reqwest::Client, AiError> {
    reqwest::Client::builder()
        .no_proxy()
        .redirect(reqwest::redirect::Policy::none())
        .connect_timeout(Duration::from_secs(5))
        .timeout(timeout)
        .build()
        .map_err(|_| AiError::ConnectionFailed)
}

pub(super) fn available() -> bool {
    // Availability is detected at runtime; keeping this true lets the UI offer
    // setup instructions on clean installs without a build-time API secret.
    true
}

pub async fn local_ai_status() -> LocalAiStatus {
    #[derive(Deserialize)]
    struct Tags {
        models: Vec<Model>,
    }
    #[derive(Deserialize)]
    struct Model {
        name: String,
    }

    let Ok(client) = client(Duration::from_secs(5)) else {
        return LocalAiStatus {
            runtime_available: false,
            model_installed: false,
        };
    };
    let Ok(mut response) = client.get(format!("{OLLAMA}/api/tags")).send().await else {
        return LocalAiStatus {
            runtime_available: false,
            model_installed: false,
        };
    };
    if !response.status().is_success() {
        return LocalAiStatus {
            runtime_available: false,
            model_installed: false,
        };
    }
    if response
        .content_length()
        .is_some_and(|length| length > MAX_TAGS_RESPONSE_BYTES as u64)
    {
        return LocalAiStatus {
            runtime_available: false,
            model_installed: false,
        };
    }
    let mut bytes = Vec::new();
    loop {
        let Ok(chunk) = response.chunk().await else {
            return LocalAiStatus {
                runtime_available: false,
                model_installed: false,
            };
        };
        let Some(chunk) = chunk else { break };
        if bytes.len() + chunk.len() > MAX_TAGS_RESPONSE_BYTES {
            return LocalAiStatus {
                runtime_available: false,
                model_installed: false,
            };
        }
        bytes.extend_from_slice(&chunk);
    }
    let Ok(body) = serde_json::from_slice::<Tags>(&bytes) else {
        return LocalAiStatus {
            runtime_available: false,
            model_installed: false,
        };
    };
    LocalAiStatus {
        runtime_available: true,
        model_installed: body.models.iter().any(|model| model.name == LOCAL_AI_MODEL),
    }
}

pub async fn install_local_ai_model(
    mut on_progress: impl FnMut(AiModelInstallProgress),
) -> Result<(), AiError> {
    #[derive(Deserialize)]
    struct PullEvent {
        status: Option<String>,
        completed: Option<u64>,
        total: Option<u64>,
        error: Option<String>,
    }

    let client = client(Duration::from_secs(30 * 60))?;
    let mut response = client
        .post(format!("{OLLAMA}/api/pull"))
        .json(&serde_json::json!({ "model": LOCAL_AI_MODEL, "stream": true }))
        .send()
        .await
        .map_err(|error| {
            if error.is_timeout() {
                AiError::Timeout
            } else {
                AiError::ConnectionFailed
            }
        })?;
    if !response.status().is_success() {
        return Err(AiError::ConnectionFailed);
    }

    let mut pending = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|error| {
        if error.is_timeout() {
            AiError::Timeout
        } else {
            AiError::ConnectionFailed
        }
    })? {
        for byte in chunk {
            if byte == b'\n' {
                if pending.is_empty() {
                    continue;
                }
                let event: PullEvent =
                    serde_json::from_slice(&pending).map_err(|_| AiError::InvalidStream)?;
                pending.clear();
                if event.error.is_some() {
                    return Err(AiError::ModelUnavailable);
                }
                let status = event.status.unwrap_or_default();
                let complete = status == "success";
                on_progress(AiModelInstallProgress {
                    status,
                    completed: event.completed,
                    total: event.total,
                });
                if complete {
                    return Ok(());
                }
            } else {
                pending.push(byte);
                if pending.len() > MAX_PROGRESS_EVENT_BYTES {
                    return Err(AiError::ResponseTooLarge);
                }
            }
        }
    }
    if !pending.is_empty() {
        let event: PullEvent =
            serde_json::from_slice(&pending).map_err(|_| AiError::InvalidStream)?;
        if event.error.is_some() {
            return Err(AiError::ModelUnavailable);
        }
        let complete = event.status.as_deref() == Some("success");
        on_progress(AiModelInstallProgress {
            status: event.status.unwrap_or_default(),
            completed: event.completed,
            total: event.total,
        });
        if complete {
            return Ok(());
        }
    }
    Err(AiError::IncompleteStream)
}

pub async fn local_explain(
    _config: AiConfiguration,
    request: AiRequest,
    operation_id: &str,
    mut cancel: watch::Receiver<bool>,
    mut emit: impl FnMut(AiDelta) -> bool,
) -> Result<AiUsage, AiError> {
    if !super::language::valid_language_tag(&request.language) {
        return Err(AiError::InvalidContext);
    }
    let user = if let Some(context) = &request.context {
        context.validate()?;
        context.provider_json()?
    } else {
        "Connection test only. Reply with OK.".to_owned()
    };
    let body = serde_json::json!({
        "model": LOCAL_AI_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt(&request.language, request.context.as_ref())},
            {"role": "user", "content": user}
        ],
        "stream": false,
        "options": {"num_predict": 512}
    });
    if *cancel.borrow() {
        return Err(AiError::Cancelled);
    }
    let client = client(Duration::from_secs(180))?;
    let mut response = tokio::select! {
        biased;
        _ = cancel.changed() => return Err(AiError::Cancelled),
        result = client.post(format!("{OLLAMA}/api/chat")).json(&body).send() => {
            result.map_err(|error| if error.is_timeout() { AiError::Timeout } else { AiError::ConnectionFailed })?
        }
    };
    if response.status().as_u16() == 404 {
        return Err(AiError::ModelUnavailable);
    }
    if !response.status().is_success() {
        return Err(AiError::ProviderRejected);
    }
    let mut bytes = Vec::new();
    loop {
        let chunk = tokio::select! {
            biased;
            _ = cancel.changed() => return Err(AiError::Cancelled),
            result = response.chunk() => result.map_err(|error| if error.is_timeout() { AiError::Timeout } else { AiError::ConnectionFailed })?,
        };
        let Some(chunk) = chunk else { break };
        if bytes.len() + chunk.len() > MAX_RESPONSE_BYTES {
            return Err(AiError::ResponseTooLarge);
        }
        bytes.extend_from_slice(&chunk);
    }
    #[derive(Deserialize)]
    struct ChatResponse {
        message: Message,
        prompt_eval_count: Option<u64>,
        eval_count: Option<u64>,
    }
    #[derive(Deserialize)]
    struct Message {
        content: String,
    }
    let response: ChatResponse =
        serde_json::from_slice(&bytes).map_err(|_| AiError::InvalidStream)?;
    let text = response.message.content.trim().to_owned();
    if text.is_empty() {
        return Err(AiError::EmptyResponse);
    }
    if text.len() > 32 * 1024 {
        return Err(AiError::OutputLimit);
    }
    if !emit(AiDelta::Text(text)) {
        return Err(AiError::Cancelled);
    }
    log::info!("local_ai_request_completed operation_id={operation_id}");
    Ok(AiUsage {
        prompt_tokens: response.prompt_eval_count,
        completion_tokens: response.eval_count,
    })
}
