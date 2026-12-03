use laravel::testing::prelude::*;

#[laravel::test]
async fn the_home_page_opens_the_viewer(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_see("/manifest.webmanifest")
        .assert_inertia()
        .component("Viewer");
}

#[test]
fn the_manifest_registers_markdown_files_for_the_installed_app() {
    let manifest = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/public/manifest.webmanifest"))
        .expect("public/manifest.webmanifest exists");
    let manifest: serde_json::Value = serde_json::from_str(&manifest).expect("the manifest is valid JSON");

    assert_eq!(manifest["display"], "standalone");
    assert_eq!(manifest["start_url"], "/");

    let handler = &manifest["file_handlers"][0];
    assert_eq!(handler["action"], "/");

    let extensions = handler["accept"]["text/markdown"]
        .as_array()
        .expect("text/markdown extensions");
    assert!(extensions.contains(&json!(".md")));
}
