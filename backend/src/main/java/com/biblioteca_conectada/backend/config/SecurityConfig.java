package com.biblioteca_conectada.backend.config;

import com.biblioteca_conectada.backend.service.OperadorDetailsService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.ArrayList;
import java.util.List;

@Configuration
public class SecurityConfig {

    // RNF03: protege as senhas armazenadas no sistema.
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // RF09: autentica os operadores cadastrados.
    @Bean
    public DaoAuthenticationProvider authenticationProvider(
            OperadorDetailsService operadorDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(operadorDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    // Configura a comunicação entre o frontend e a API.
    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins}") String allowedOrigins) {

        List<String> origensPermitidas = new ArrayList<>();

        if (allowedOrigins != null) {
            for (String origem : allowedOrigins.split(",")) {
                String origemNormalizada = origem.trim();

                if (!origemNormalizada.isEmpty()
                        && !origensPermitidas.contains(origemNormalizada)) {

                    origensPermitidas.add(origemNormalizada);
                }
            }
        }

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(origensPermitidas);

        configuration.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
        ));

        configuration.setAllowedHeaders(List.of(
                "Authorization",
                "Content-Type",
                "Accept"
        ));

        configuration.setAllowCredentials(false);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    // RF09 e RNF03: protege as rotas e controla o acesso dos operadores.
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            DaoAuthenticationProvider authenticationProvider,
            CorsConfigurationSource corsConfigurationSource)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(
                    corsConfigurationSource
            ))

            .authenticationProvider(authenticationProvider)

            .sessionManagement(session -> session
                    .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers(
                        HttpMethod.OPTIONS,
                        "/**"
                ).permitAll()

                .requestMatchers(
                        "/swagger-ui/**",
                        "/swagger-ui.html",
                        "/v3/api-docs/**"
                ).permitAll()

                // RF01: permite o cadastro público de usuários.
                .requestMatchers(
                        HttpMethod.POST,
                        "/api/usuarios"
                ).permitAll()

                .requestMatchers(
                        HttpMethod.GET,
                        "/api/operadores/me"
                ).hasAnyRole("OPERADOR", "COORDENADOR")

                .requestMatchers(
                        HttpMethod.GET,
                        "/api/operadores/resumo"
                ).hasAnyRole("OPERADOR", "COORDENADOR")

                // RNF03: protege a consulta e visualização dos comprovantes.
                .requestMatchers(
                        HttpMethod.GET,
                        "/api/documentos",
                        "/api/documentos/**"
                ).hasAnyRole("OPERADOR", "COORDENADOR")

                .requestMatchers(
                        "/api/operadores",
                        "/api/operadores/**"
                ).hasRole("COORDENADOR")

                .anyRequest().authenticated()
            )

            .httpBasic(basic -> {});

        return http.build();
    }
}
