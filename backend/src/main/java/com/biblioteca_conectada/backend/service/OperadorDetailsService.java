package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.repository.OperadorRepository;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class OperadorDetailsService implements UserDetailsService {

    private final OperadorRepository operadorRepository;

    public OperadorDetailsService(
            OperadorRepository operadorRepository) {
        this.operadorRepository = operadorRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String usuario)
            throws UsernameNotFoundException {

        Operador operador = operadorRepository.findByUsuario(usuario)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Operador não encontrado."
                ));

        boolean operadorAtivo =
                operador.getStatus_operador() != null
                && operador.getStatus_operador()
                        .trim()
                        .equalsIgnoreCase("Ativo");

        String perfil = operador.getPerfil_acesso() == null
                ? "OPERADOR"
                : operador.getPerfil_acesso()
                        .trim()
                        .toUpperCase(Locale.ROOT);

        if (!perfil.equals("COORDENADOR")
                && !perfil.equals("OPERADOR")) {
            throw new UsernameNotFoundException(
                    "Perfil de acesso inválido."
            );
        }

        return User.withUsername(operador.getUsuario())
                .password(operador.getSenha_hash())
                .roles(perfil)
                .disabled(!operadorAtivo)
                .build();
    }
}
