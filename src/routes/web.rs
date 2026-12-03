use laravel::prelude::*;

use crate::http::handlers::viewer;

pub fn routes(route: &mut Router) {
    route.get("/", viewer::show);

    route.fallback(async || laravel::abort(404));
}
