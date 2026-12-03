use laravel::prelude::*;

use crate::http::handlers::{prompt_structures, viewer};

pub fn routes(route: &mut Router) {
    route.get("/", viewer::show);
    route.post("/prompt-structures", prompt_structures::store);

    route.fallback(async || laravel::abort(404));
}
