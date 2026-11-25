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
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

@Service
public class MovimentacaoService {

    private static final ZoneId FUSO_HORARIO =
            ZoneId.of("America/Araguaina");

    private static final LocalTime HORARIO_LIMITE =
            LocalTime.of(21, 45);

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
    public Movimentacao salvar(
            Movimentacao movimentacao,
            Long idOperadorAutenticado) {

        if (movimentacao == null
                || movimentacao.getId_usuario() == null
                || movimentacao.getId_chave() == null
                || idOperadorAutenticado == null) {

            throw new IllegalArgumentException(
                    "Informe o usuário e a chave."
            );
        }

        if (!usuarioRepository.existsById(movimentacao.getId_usuario())) {
            throw new IllegalArgumentException("Usuário não encontrado.");
        }

        Chave chave = chaveRepository.findById(
                movimentacao.getId_chave()
        ).orElseThrow(
                () -> new IllegalArgumentException("Chave não encontrada.")
        );

        if (!operadorRepository.existsById(idOperadorAutenticado)) {
            throw new IllegalArgumentException("Operador autenticado não encontrado.");
        }

        if (!"Disponível".equalsIgnoreCase(chave.getSituacao())) {
            throw new IllegalArgumentException(
                    "Chave não está disponível."
            );
        }

        if (movimentacaoRepository.existeEmprestimoAtivoPorUsuario(
                movimentacao.getId_usuario())) {

            throw new IllegalArgumentException(
                    "Usuário possui empréstimo pendente."
            );
        }

        if (movimentacaoRepository.existeEmprestimoAtivoPorChave(
                movimentacao.getId_chave())) {

            throw new IllegalArgumentException(
                    "Chave já possui empréstimo ativo."
            );
        }

        LocalDateTime agora = LocalDateTime.now(FUSO_HORARIO);

        movimentacao.setId_movimentacao(null);
        movimentacao.setId_operador_emp(idOperadorAutenticado);
        movimentacao.setData_emp(agora.toLocalDate());
        movimentacao.setHora_entrada(agora.toLocalTime().withNano(0));
        movimentacao.setId_operador_devo(null);
        movimentacao.setData_devolucao(null);
        movimentacao.setHora_saida(null);
        movimentacao.setDevolucao_atrasada(false);

        chave.setSituacao("Emprestada");
        chaveRepository.save(chave);

        return movimentacaoRepository.save(movimentacao);
    }

    @Transactional
    public Movimentacao devolver(Long id, Long idOperadorDevo) {

        if (id == null || idOperadorDevo == null) {
            throw new IllegalArgumentException(
                    "Informe a movimentação e o operador."
            );
        }

        Movimentacao movimentacao = movimentacaoRepository.findById(id)
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "Empréstimo não encontrado."
                        )
                );

        if (movimentacao.getData_devolucao() != null) {
            throw new IllegalArgumentException(
                    "Esta chave já foi devolvida."
            );
        }

        if (!operadorRepository.existsById(idOperadorDevo)) {
            throw new IllegalArgumentException("Operador não encontrado.");
        }

        Chave chave = chaveRepository.findById(
                movimentacao.getId_chave()
        ).orElseThrow(
                () -> new IllegalArgumentException("Chave não encontrada.")
        );

        LocalDateTime agora = LocalDateTime.now(FUSO_HORARIO);

        if (ultrapassouHorarioLimite(movimentacao, agora)) {
            movimentacao.setDevolucao_atrasada(true);
        }

        movimentacao.setId_operador_devo(idOperadorDevo);
        movimentacao.setData_devolucao(agora.toLocalDate());
        movimentacao.setHora_saida(agora.toLocalTime().withNano(0));

        chave.setSituacao("Disponível");
        chaveRepository.save(chave);

        return movimentacaoRepository.save(movimentacao);
    }

    @Scheduled(
            cron = "0 45 21 * * *",
            zone = "America/Araguaina"
    )
    @Transactional
    public void marcarChavesNaoDevolvidas() {

        List<Movimentacao> emprestimosAtivos =
                movimentacaoRepository.buscarEmprestimosAtivos();

        for (Movimentacao movimentacao : emprestimosAtivos) {

            movimentacao.setDevolucao_atrasada(true);
            movimentacaoRepository.save(movimentacao);

            Chave chave = chaveRepository.findById(
                    movimentacao.getId_chave()
            ).orElseThrow(
                    () -> new IllegalArgumentException(
                            "Chave não encontrada."
                    )
            );

            chave.setSituacao("Não devolvida");
            chaveRepository.save(chave);
        }
    }

    private boolean ultrapassouHorarioLimite(
            Movimentacao movimentacao,
            LocalDateTime instante) {

        LocalDate dataEmprestimo = movimentacao.getData_emp();

        if (dataEmprestimo == null) {
            return false;
        }

        LocalDate dataAtual = instante.toLocalDate();

        if (dataEmprestimo.isBefore(dataAtual)) {
            return true;
        }

        if (dataEmprestimo.isAfter(dataAtual)) {
            return false;
        }

        return !instante.toLocalTime().isBefore(HORARIO_LIMITE);
    }
}
