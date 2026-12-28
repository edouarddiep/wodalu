package com.wodalu.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Sert index.html pour toute route non-API, afin que le routeur Angular gère la
 * navigation côté client (même origine : web embarqué dans le jar).
 */
@Controller
public class SpaController {

    // Exclut api/actuator et tout segment contenant un point (fichiers statiques,
    // dont index.html lui-même) pour éviter une boucle de forward infinie.
    @GetMapping({"/{path:^(?!api|actuator)[^.]*$}", "/**/{path:^(?!api|actuator)[^.]*$}"})
    public String forward() {
        return "forward:/index.html";
    }
}
