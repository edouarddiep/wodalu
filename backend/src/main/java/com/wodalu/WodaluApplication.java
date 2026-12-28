package com.wodalu;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class WodaluApplication {

    public static void main(String[] args) {
        SpringApplication.run(WodaluApplication.class, args);
    }
}
