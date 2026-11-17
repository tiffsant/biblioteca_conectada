package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.repository.OperadorRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class OperadorDetailsService implements UserDetailsService {

    private final OperadorRepository operadorRepository;

    public OperadorDetailsService(OperadorRepository operadorRepository) {
        this.operadorRepository = operadorRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String usuario)
            throws UsernameNotFoundException {

        Operador operador = operadorRepository.findByUsuario(usuario)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Operador não encontrado."
                ));

        return User.withUsername(operador.getUsuario())
                .password(operador.getSenha_hash())
                .roles("OPERADOR")
                .build();
    }
}