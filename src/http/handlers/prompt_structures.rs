use laravel::config::Section;
use laravel::prelude::*;
use serde_json::json;

use crate::config::services::Nan;
use crate::services::nan::{self, NanError};

#[laravel::input]
#[validate(anyone)]
pub struct Draft {
    #[validate(required, max_length(20000))]
    pub draft: String,
}

pub async fn store(config: Section<Nan>, Valid(input): Valid<Draft>) -> Response {
    match nan::structure_prompt(&config, &input.draft).await {
        Ok(prompt) => Json(json!({ "prompt": prompt })).into_response(),
        Err(error) => {
            tracing::warn!(%error, "structuring a prompt failed");

            failure(error)
        }
    }
}

fn failure(error: NanError) -> Response {
    let (status, message) = match error {
        NanError::NotConfigured => (
            StatusCode::SERVICE_UNAVAILABLE,
            "Falta configurar NAN_API_KEY y NAN_MODEL en el servidor.".to_owned(),
        ),
        NanError::Unreachable => (
            StatusCode::GATEWAY_TIMEOUT,
            "No se pudo contactar con NaN o tardó demasiado. Tu borrador sigue aquí; inténtalo de nuevo.".to_owned(),
        ),
        NanError::Status(code) => (
            StatusCode::BAD_GATEWAY,
            format!("NaN respondió con un error ({code}). Tu borrador sigue aquí; inténtalo de nuevo."),
        ),
        NanError::UnexpectedResponse => (
            StatusCode::BAD_GATEWAY,
            "NaN devolvió una respuesta inesperada. Tu borrador sigue aquí; inténtalo de nuevo.".to_owned(),
        ),
    };

    (status, Json(json!({ "message": message }))).into_response()
}
