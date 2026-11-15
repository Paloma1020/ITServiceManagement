package com.paloma.bitcare;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class BitcareApplication {

	public static void main(String[] args) {
		SpringApplication.run(BitcareApplication.class, args);
	}

}
