use laravel::config::Section;
use laravel::time::ExactDuration;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

// No `Debug`, so the API key can never end up in a log line...
#[derive(Clone, Section)]
pub struct Nan {
    #[env("NAN_API_KEY")]
    pub api_key: Option<String>,

    #[env("NAN_MODEL")]
    pub model: Option<String>,

    #[env("NAN_TIMEOUT", seconds, default = 60)]
    pub timeout: ExactDuration,
}

impl Nan {
    pub fn credentials(&self) -> Option<(&str, &str)> {
        let key = self.api_key.as_deref().map(str::trim).filter(|key| !key.is_empty())?;
        let model = self.model.as_deref().map(str::trim).filter(|model| !model.is_empty())?;

        Some((key, model))
    }
}
