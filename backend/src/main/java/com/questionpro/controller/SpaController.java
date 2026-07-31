package com.questionpro.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    /**
     * Forwards non-API, non-upload, non-assets, and non-static-asset routes to the single-page application index.html.
     * This ensures React Router client-side routes (e.g. /student/login, /admin/dashboard) do not produce 404 errors on page refresh.
     */
    @GetMapping(value = {
        "/",
        "/{path:^(?!api|uploads|assets|static|.*\\..*$).*}",
        "/{path:^(?!api|uploads|assets|static|.*\\..*$).*}/**"
    })
    public String forward() {
        return "forward:/index.html";
    }
}

