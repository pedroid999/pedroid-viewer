use laravel::http::Method;
use laravel::http::client;
use laravel::testing::prelude::*;

const NAN_URL: &str = "https://api.nan.builders/v1/chat/completions";

fn configured() -> Application {
    app::testing::configure()
        .with_env("NAN_API_KEY", "test-nan-key")
        .with_env("NAN_MODEL", "test-model")
        .create()
}

fn unconfigured() -> Application {
    app::testing::configure()
        .with_env("NAN_API_KEY", "")
        .with_env("NAN_MODEL", "")
        .create()
}

fn completion(content: &str) -> serde_json::Value {
    json!({ "choices": [{ "message": { "role": "assistant", "content": content } }] })
}

#[laravel::test(app = configured)]
async fn an_empty_draft_is_rejected_without_calling_nan(app: Application) {
    let http = client::fake();

    app.post("/prompt-structures")
        .json(json!({ "draft": "   " }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["draft"]);

    http.assert_nothing_sent();
}

#[laravel::test(app = configured)]
async fn an_oversized_draft_is_rejected_without_calling_nan(app: Application) {
    let http = client::fake();

    app.post("/prompt-structures")
        .json(json!({ "draft": "a".repeat(20_001) }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["draft"]);

    http.assert_nothing_sent();
}

#[laravel::test(app = configured)]
async fn a_draft_comes_back_as_a_structured_prompt(app: Application) {
    let http = client::fake()
        .with(NAN_URL, completion("## Objetivo\nLeer Markdown"))
        .prevent_stray_requests();

    app.post("/prompt-structures")
        .json(json!({ "draft": "Quiero leer Markdown sin abrir un IDE" }))
        .await
        .assert_ok()
        .assert_json(json!({ "prompt": "## Objetivo\nLeer Markdown" }));

    http.assert_sent(|request| {
        let body = request.data();
        let messages = body["messages"].as_array().cloned().unwrap_or_default();

        request.method() == Method::POST
            && request.url() == NAN_URL
            && request.has_header("authorization", "Bearer test-nan-key")
            && body["model"] == "test-model"
            && body["stream"] == false
            && messages.last().is_some_and(|message| {
                message["role"] == "user" && message["content"] == "Quiero leer Markdown sin abrir un IDE"
            })
    });
}

#[laravel::test(app = configured)]
async fn a_provider_error_returns_a_useful_message(app: Application) {
    let _http = client::fake().with(NAN_URL, client::response().status(500).json(json!({ "error": "boom" })));

    app.post("/prompt-structures")
        .json(json!({ "draft": "Un borrador" }))
        .await
        .assert_status(502)
        .assert_json_path(
            "message",
            "NaN respondió con un error (500). Tu borrador sigue aquí; inténtalo de nuevo.",
        );
}

#[laravel::test(app = configured)]
async fn an_unreachable_provider_returns_a_useful_message(app: Application) {
    let _http = client::fake().with(NAN_URL, client::failed_connection());

    app.post("/prompt-structures")
        .json(json!({ "draft": "Un borrador" }))
        .await
        .assert_status(504)
        .assert_json_path(
            "message",
            "No se pudo contactar con NaN o tardó demasiado. Tu borrador sigue aquí; inténtalo de nuevo.",
        );
}

#[laravel::test(app = unconfigured)]
async fn a_missing_configuration_is_reported_without_calling_nan(app: Application) {
    let http = client::fake();

    app.post("/prompt-structures")
        .json(json!({ "draft": "Un borrador" }))
        .await
        .assert_status(503)
        .assert_json_path("message", "Falta configurar NAN_API_KEY y NAN_MODEL en el servidor.");

    http.assert_nothing_sent();
}
