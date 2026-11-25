package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.DocumentoUsuario;
import com.biblioteca_conectada.backend.repository.DocumentoUsuarioRepository;
import com.biblioteca_conectada.backend.repository.UsuarioRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.InvalidPathException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
public class DocumentoUsuarioService {

    private static final long TAMANHO_MAXIMO =
            5L * 1024L * 1024L;

    private final DocumentoUsuarioRepository documentoRepository;
    private final UsuarioRepository usuarioRepository;
    private final Path diretorioDocumentos;

    public DocumentoUsuarioService(
            DocumentoUsuarioRepository documentoRepository,
            UsuarioRepository usuarioRepository,
            @Value("${app.upload.documentos-dir:uploads/documentos}")
            String diretorio) {

        this.documentoRepository = documentoRepository;
        this.usuarioRepository = usuarioRepository;

        this.diretorioDocumentos =
                Paths.get(diretorio).toAbsolutePath().normalize();
    }

    @Transactional(readOnly = true)
    public List<DocumentoUsuario> listarTodos() {
        return documentoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<DocumentoUsuario> buscarPorId(Long id) {
        if (id == null) {
            return Optional.empty();
        }

        return documentoRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<DocumentoUsuario> buscarPorUsuario(Long idUsuario) {
        if (idUsuario == null) {
            throw new IllegalArgumentException(
                    "Informe o usuário para consultar os documentos."
            );
        }

        return documentoRepository.buscarPorUsuario(idUsuario);
    }

    @Transactional
    public DocumentoUsuario salvar(
            Long idUsuario,
            MultipartFile arquivo) {

        if (idUsuario == null) {
            throw new IllegalArgumentException(
                    "Informe o usuário para vincular o comprovante."
            );
        }

        if (arquivo == null || arquivo.isEmpty()) {
            throw new IllegalArgumentException(
                    "Selecione um comprovante."
            );
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new IllegalArgumentException(
                    "O arquivo deve ter no máximo 5 MB."
            );
        }

        if (!usuarioRepository.existsById(idUsuario)) {
            throw new IllegalArgumentException(
                    "Usuário não encontrado para vincular o documento."
            );
        }

        String extensao = obterExtensaoValida(arquivo);
        String nomeOriginal = obterNomeSeguro(arquivo);

        String nomeArmazenado = UUID.randomUUID() + extensao;

        Path destino = null;

        try {
            Files.createDirectories(diretorioDocumentos);

            Path diretorioReal = diretorioDocumentos.toRealPath();

            destino = diretorioReal
                    .resolve(nomeArmazenado)
                    .normalize();

            if (!destino.startsWith(diretorioReal)) {
                throw new IllegalArgumentException(
                        "Caminho de arquivo inválido."
                );
            }

            try (InputStream entrada = arquivo.getInputStream()) {
                Files.copy(entrada, destino);
            }

            DocumentoUsuario documento = new DocumentoUsuario();

            documento.setId_usuario(idUsuario);
            documento.setNome_arquivo(nomeOriginal);
            documento.setCaminho_arquivo(destino.toString());

            return documentoRepository.save(documento);

        } catch (IOException erro) {
            excluirArquivo(destino);

            throw new IllegalStateException(
                    "Não foi possível armazenar o comprovante.",
                    erro
            );

        } catch (RuntimeException erro) {
            excluirArquivo(destino);
            throw erro;
        }
    }

    @Transactional(readOnly = true)
    public Optional<ArquivoDocumento> buscarArquivo(Long id) {

        if (id == null) {
            return Optional.empty();
        }

        Optional<DocumentoUsuario> documentoOptional =
                documentoRepository.findById(id);

        if (documentoOptional.isEmpty()) {
            return Optional.empty();
        }

        DocumentoUsuario documento = documentoOptional.get();

        String caminhoArmazenado = documento.getCaminho_arquivo();

        if (caminhoArmazenado == null
                || caminhoArmazenado.isBlank()) {

            return Optional.empty();
        }

        try {
            Path diretorioReal = diretorioDocumentos.toRealPath();

            Path caminhoReal = Paths.get(caminhoArmazenado)
                    .toAbsolutePath()
                    .normalize()
                    .toRealPath();

            if (!caminhoReal.startsWith(diretorioReal)) {
                return Optional.empty();
            }

            if (!Files.isRegularFile(caminhoReal)
                    || !Files.isReadable(caminhoReal)) {

                return Optional.empty();
            }

            String contentType = obterTipoConteudo(caminhoReal);

            if (contentType == null) {
                return Optional.empty();
            }

            String nomeArquivo = obterNomeExibicao(
                    documento.getNome_arquivo()
            );

            return Optional.of(
                    new ArquivoDocumento(
                            caminhoReal,
                            nomeArquivo,
                            contentType
                    )
            );

        } catch (IOException | InvalidPathException erro) {
            return Optional.empty();
        }
    }

    private String obterExtensaoValida(MultipartFile arquivo) {

        String nome = arquivo.getOriginalFilename();

        if (nome == null || !nome.contains(".")) {
            throw new IllegalArgumentException(
                    "Formato de arquivo inválido."
            );
        }

        String extensao = nome.substring(
                nome.lastIndexOf('.')
        ).toLowerCase(Locale.ROOT);

        String tipo = arquivo.getContentType();

        if (tipo != null) {
            tipo = tipo.trim().toLowerCase(Locale.ROOT);
        }

        boolean tipoDeclaradoValido =
                (".pdf".equals(extensao)
                        && "application/pdf".equals(tipo))
                ||
                ((".jpg".equals(extensao)
                        || ".jpeg".equals(extensao))
                        && "image/jpeg".equals(tipo))
                ||
                (".png".equals(extensao)
                        && "image/png".equals(tipo));

        if (!tipoDeclaradoValido) {
            throw new IllegalArgumentException(
                    "Envie um arquivo PDF, JPG ou PNG."
            );
        }

        validarConteudoArquivo(arquivo, extensao);

        return extensao;
    }

    private void validarConteudoArquivo(
            MultipartFile arquivo,
            String extensao) {

        try (InputStream entrada = arquivo.getInputStream()) {

            byte[] assinatura = entrada.readNBytes(8);

            boolean valido;

            if (".pdf".equals(extensao)) {

                valido = assinatura.length >= 5
                        && assinatura[0] == '%'
                        && assinatura[1] == 'P'
                        && assinatura[2] == 'D'
                        && assinatura[3] == 'F'
                        && assinatura[4] == '-';

            } else if (".jpg".equals(extensao)
                    || ".jpeg".equals(extensao)) {

                valido = assinatura.length >= 3
                        && (assinatura[0] & 0xFF) == 0xFF
                        && (assinatura[1] & 0xFF) == 0xD8
                        && (assinatura[2] & 0xFF) == 0xFF;

            } else if (".png".equals(extensao)) {

                byte[] assinaturaPng = {
                        (byte) 0x89,
                        0x50,
                        0x4E,
                        0x47,
                        0x0D,
                        0x0A,
                        0x1A,
                        0x0A
                };

                valido = assinatura.length == assinaturaPng.length;

                for (int i = 0; valido && i < assinatura.length; i++) {
                    valido = assinatura[i] == assinaturaPng[i];
                }

            } else {
                valido = false;
            }

            if (!valido) {
                throw new IllegalArgumentException(
                        "O conteúdo do arquivo não corresponde ao formato informado."
                );
            }

        } catch (IOException erro) {
            throw new IllegalArgumentException(
                    "Não foi possível verificar o conteúdo do comprovante.",
                    erro
            );
        }
    }

    private String obterTipoConteudo(Path caminho) {

        String nome = caminho.getFileName()
                .toString()
                .toLowerCase(Locale.ROOT);

        if (nome.endsWith(".pdf")) {
            return "application/pdf";
        }

        if (nome.endsWith(".jpg") || nome.endsWith(".jpeg")) {
            return "image/jpeg";
        }

        if (nome.endsWith(".png")) {
            return "image/png";
        }

        return null;
    }

    private String obterNomeSeguro(MultipartFile arquivo) {

        String nome = arquivo.getOriginalFilename();

        if (nome == null || nome.isBlank()) {
            return "comprovante";
        }

        nome = nome.replace("\\", "/");
        nome = nome.substring(nome.lastIndexOf('/') + 1);
        nome = nome.replaceAll("[\\p{Cntrl}]", "").trim();

        if (nome.isBlank()) {
            return "comprovante";
        }

        if (nome.length() > 255) {
            nome = nome.substring(0, 255);
        }

        return nome;
    }

    private String obterNomeExibicao(String nome) {

        if (nome == null || nome.isBlank()) {
            return "comprovante";
        }

        nome = nome.replace("\\", "/");
        nome = nome.substring(nome.lastIndexOf('/') + 1);
        nome = nome.replaceAll("[\\p{Cntrl}]", "").trim();

        if (nome.isBlank()) {
            return "comprovante";
        }

        if (nome.length() > 255) {
            nome = nome.substring(0, 255);
        }

        return nome;
    }

    private void excluirArquivo(Path caminho) {

        if (caminho == null) {
            return;
        }

        try {
            Files.deleteIfExists(caminho);
        } catch (IOException ignored) {
            // A exclusão não deve ocultar o erro original.
        }
    }

    public record ArquivoDocumento(
            Path caminho,
            String nomeArquivo,
            String contentType
    ) {
    }
}
