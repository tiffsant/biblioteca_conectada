package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Movimentacao;
import com.biblioteca_conectada.backend.entity.Chave;
import com.biblioteca_conectada.backend.repository.MovimentacaoRepository;
import com.biblioteca_conectada.backend.repository.UsuarioRepository;
import com.biblioteca_conectada.backend.repository.ChaveRepository;
import com.biblioteca_conectada.backend.repository.OperadorRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class MovimentacaoService {

    private final MovimentacaoRepository movimentacaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ChaveRepository chaveRepository;
    private final OperadorRepository operadorRepository;

    public MovimentacaoService(
            MovimentacaoRepository movimentacaoRepository,
            UsuarioRepository usuarioRepository,
            ChaveRepository chaveRepository,
            OperadorRepository operadorRepository) {

        this.movimentacaoRepository = movimentacaoRepository;
        this.usuarioRepository = usuarioRepository;
        this.chaveRepository = chaveRepository;
        this.operadorRepository = operadorRepository;
    }

    public List<Movimentacao> listarTodas() {
        return movimentacaoRepository.findAll();
    }

    public Optional<Movimentacao> buscarPorId(Long id) {
        return movimentacaoRepository.findById(id);
    }

    @Transactional
    public Movimentacao salvar(Movimentacao movimentacao) {

        if (movimentacao.getId_usuario() == null ||
            movimentacao.getId_chave() == null ||
            movimentacao.getId_operador_emp() == null) {
            throw new IllegalArgumentException("Informe o usuário, a chave e o operador.");
        }

        if (!usuarioRepository.existsById(movimentacao.getId_usuario())) {
            throw new IllegalArgumentException("Usuário não encontrado.");
        }

        Chave chave = chaveRepository.findById(movimentacao.getId_chave())
                .orElseThrow(() -> new IllegalArgumentException("Chave não encontrada."));

        if (!operadorRepository.existsById(movimentacao.getId_operador_emp())) {
            throw new IllegalArgumentException("Operador não encontrado.");
        }

        if (!"Disponível".equalsIgnoreCase(chave.getSituacao())) {
            throw new IllegalArgumentException("Chave não está disponível.");
        }

        if (movimentacaoRepository.existeEmprestimoAtivoPorUsuario(
                movimentacao.getId_usuario())) {
            throw new IllegalArgumentException("Usuário possui empréstimo pendente.");
        }

        if (movimentacaoRepository.existeEmprestimoAtivoPorChave(
                movimentacao.getId_chave())) {
            throw new IllegalArgumentException("Chave já possui empréstimo ativo.");
        }

        movimentacao.setId_movimentacao(null);
        movimentacao.setData_emp(LocalDate.now());
        movimentacao.setHora_entrada(LocalTime.now().withNano(0));
        movimentacao.setId_operador_devo(null);
        movimentacao.setData_devolucao(null);
        movimentacao.setHora_saida(null);

        chave.setSituacao("Emprestada");
        chaveRepository.save(chave);

        return movimentacaoRepository.save(movimentacao);
    }

    @Transactional
    public Movimentacao devolver(Long id, Long idOperadorDevo) {

        if (id == null || idOperadorDevo == null) {
            throw new IllegalArgumentException("Informe a movimentação e o operador.");
        }

        Movimentacao movimentacao = movimentacaoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Empréstimo não encontrado."));

        if (movimentacao.getData_devolucao() != null) {
            throw new IllegalArgumentException("Esta chave já foi devolvida.");
        }

        if (!operadorRepository.existsById(idOperadorDevo)) {
            throw new IllegalArgumentException("Operador não encontrado.");
        }

        Chave chave = chaveRepository.findById(movimentacao.getId_chave())
                .orElseThrow(() -> new IllegalArgumentException("Chave não encontrada."));

        movimentacao.setId_operador_devo(idOperadorDevo);
        movimentacao.setData_devolucao(LocalDate.now());
        movimentacao.setHora_saida(LocalTime.now().withNano(0));

        chave.setSituacao("Disponível");
        chaveRepository.save(chave);

        return movimentacaoRepository.save(movimentacao);
    }

    @Scheduled(cron = "0 45 21 * * *", zone = "America/Araguaina")
    @Transactional
    public void marcarChavesNaoDevolvidas() {

        List<Movimentacao> emprestimosAtivos =
                movimentacaoRepository.buscarEmprestimosAtivos();

        for (Movimentacao movimentacao : emprestimosAtivos) {

            Chave chave = chaveRepository.findById(movimentacao.getId_chave())
                    .orElseThrow(() -> new IllegalArgumentException("Chave não encontrada."));

            chave.setSituacao("Não devolvida");
            chaveRepository.save(chave);
        }
    }
}