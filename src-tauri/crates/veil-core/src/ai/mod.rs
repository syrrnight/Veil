//! AI explanations and configuration; model output never receives filesystem capabilities.
mod configuration;
mod configuration_file;
mod context;
mod discovery;
#[cfg(test)]
mod evaluation;
mod language;
mod local_ai;
mod preferences;
mod prompt;
mod prompt_schema;
mod provider_error;
mod stream;
mod transport;

pub use configuration::{
    AiConfiguration, AiConfigurationUpdate, AiCustomHeader, AiServiceMode, AiSettings,
    ReasoningMode,
};
pub use context::{AiContext, AiPlatform, AiSubject};
pub use discovery::{discover_local_models, InstalledLocalModel, LocalModelProvider};
pub use local_ai::{
    install_local_ai_model, local_ai_status, local_explain, AiModelInstallProgress, LocalAiStatus,
};
pub use preferences::AiPreferences;
pub use transport::{explain, AiDelta, AiRequest, AiUsage};

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub enum AiError {
    Disabled,
    InvalidConfiguration,
    InvalidContext,
    NotConfigured,
    ConfigurationUnavailable,
    Busy,
    Cancelled,
    Unauthorized,
    QuotaExceeded,
    ModelUnavailable,
    ProviderRejected,
    ConnectionFailed,
    Timeout,
    InvalidStream,
    IncompleteStream,
    OutputLimit,
    EmptyResponse,
    ResponseTooLarge,
    FreeUnavailable,
}
