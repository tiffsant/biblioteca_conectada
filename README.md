# 📚 Biblioteca Conectada

## Sistema de Identificação de Usuários e Controle de Chaves

*Projeto acadêmico — Análise e Desenvolvimento de Sistemas | ULBRA.*

A Biblioteca Conectada é um sistema web desenvolvido para auxiliar na identificação dos usuários de uma biblioteca universitária e no controle dos empréstimos e das devoluções das chaves dos armários utilizados para guardar seus pertences.

A aplicação permite cadastrar alunos, professores, funcionários e visitantes, emitir carteirinhas digitais, gerenciar as chaves dos armários e acompanhar as movimentações realizadas pelos operadores. Seu objetivo é organizar os registros e facilitar o trabalho diário da equipe da biblioteca.

---

## 🌐 1. Acesso ao sistema

A aplicação está publicada na internet e pode ser acessada por meio de um navegador, sem necessidade de instalação no computador do usuário.

| Recurso | Acesso |
|---|---|
| 💻 Sistema Biblioteca Conectada | [Acessar](https://biblioteca-conectada.vercel.app/) |
| 📝 Cadastro público | [Acessar](https://biblioteca-conectada.vercel.app/cadastro) |
| 📦 Repositório GitHub | [Acessar](https://github.com/tiffsant/biblioteca_conectada) |

### Hospedagem

- **Vercel:** hospedagem do frontend desenvolvido com React e Vite.
- **Railway:** hospedagem do backend desenvolvido com Java e Spring Boot.
- **Railway MySQL:** banco de dados utilizado para armazenar os cadastros, as chaves, os operadores e as movimentações.

O backend disponibiliza uma API REST consumida pelo frontend. O endereço da API é utilizado na comunicação interna da aplicação e não constitui um acesso separado destinado ao usuário final.

**Cadastro público:** o formulário está disponível na rota `/cadastro`, sem necessidade de autenticação de operador. O acesso direto à rota foi testado com sucesso no ambiente publicado.

---

## 📋 2. Funcionalidades do sistema

| Código | Funcionalidade |
|---|---|
| RF01 | Cadastro público de alunos, professores, funcionários e visitantes. |
| RF02 | Emissão de carteirinhas digitais com dados de identificação e código de barras. |
| RF03 | Identificação de usuários por código de barras. |
| RF04 | Cadastro, consulta e gerenciamento das chaves dos armários. |
| RF05 | Registro de empréstimos com identificação do usuário, da chave e do operador responsável. |
| RF06 | Registro de devoluções com identificação do operador responsável. |
| RF07 | Controle da situação das chaves: Disponível, Emprestada e Não devolvida. |
| RF08 | Armazenamento do histórico das movimentações. |
| RF09 | Autenticação dos operadores da biblioteca. |
| RF10 | Painel de controle com indicadores das chaves e dos empréstimos. |
| RF11 | Consulta e filtragem do histórico de movimentações. |
| RF12 | Relatórios de movimentações por período. |
| RF13 | Consulta e atualização dos usuários cadastrados. |
| RF14 | Validação para evitar cadastros duplicados por CPF/CGU. |

Os requisitos representam as funcionalidades previstas e desenvolvidas no projeto. A validação de cada fluxo deve considerar também os testes realizados no ambiente publicado.

---

## 📝 3. Cadastro público

O cadastro público permite que o próprio usuário informe seus dados, sem precisar de uma conta de operador.

O formulário contempla quatro tipos de vínculo:

- Aluno(a);
- Professor(a);
- Funcionário(a);
- Visitante.

Os campos apresentados variam conforme o vínculo selecionado. Para os alunos, o formulário também permite o envio do comprovante de matrícula, quando necessário.

Após o envio e a validação dos dados, o sistema registra o usuário e gera sua carteirinha digital com nome, CPF/CGU, tipo de vínculo e código de barras.

O backend disponibiliza a operação pública de criação de usuários pelo endpoint `POST /api/usuarios`. As consultas, atualizações e demais operações administrativas continuam protegidas por autenticação.

---

## 👥 4. Perfis de acesso e segurança

O sistema separa o cadastro público das funções administrativas.

| Perfil | Permissões |
|---|---|
| **Usuário da biblioteca** | Acessa o formulário público, realiza o cadastro e recebe sua carteirinha digital. Não acessa o painel administrativo. |
| **Operador (`OPERADOR`)** | Acessa as funções operacionais da biblioteca, conforme as permissões definidas no backend. |
| **Coordenação (`COORDENADOR`)** | Possui acesso às funções administrativas autorizadas, incluindo o gerenciamento de operadores. |

Os perfis utilizados na autenticação do backend são `OPERADOR` e `COORDENADOR`. Não há um perfil denominado `ADMINISTRADOR` no cadastro atual do banco de dados.

A autenticação dos operadores utiliza HTTP Basic. O endpoint `GET /api/operadores/me` verifica as credenciais e retorna os dados do operador autenticado.

As rotas administrativas exigem autenticação. O cadastro público de usuários é a exceção prevista para permitir que pessoas sem login realizem seu próprio cadastro.

**As credenciais dos operadores não são disponibilizadas neste README.** Para a avaliação, deverá ser utilizada uma credencial previamente confirmada no ambiente publicado.

---

## ⚙️ 5. Regras de negócio principais

- **Identificação:** cada usuário é cadastrado conforme seu vínculo, utilizando CPF/CGU e código de barras.
- **Carteirinha digital:** apresenta os dados de identificação, o vínculo institucional, o logotipo e o código de barras.
- **Empréstimos:** registram o usuário, a chave, a data, o horário e o operador responsável.
- **Disponibilidade:** uma chave com empréstimo em aberto não pode ser emprestada novamente.
- **Devoluções:** registram a data, o horário e o operador responsável pelo recebimento, mantendo o histórico do empréstimo original.
- **Pendências:** o sistema identifica chaves que não tiveram sua devolução registrada.
- **Situação das chaves:** são utilizadas as situações Disponível, Emprestada e Não devolvida.
- **Rotina das 21h45:** o projeto prevê uma rotina automática para identificar empréstimos sem devolução e atualizar a situação correspondente. A execução dessa rotina no ambiente de produção ainda precisa ser confirmada.
- **Fuso horário:** as operações de data e horário utilizam `America/Araguaina`.
- **Integridade dos dados:** o backend realiza validações para evitar inconsistências nos cadastros e nas movimentações.

---

## 🛠️ 6. Tecnologias utilizadas

As versões abaixo correspondem às dependências declaradas nos arquivos de configuração do projeto e às versões identificadas nos ambientes de desenvolvimento e publicação.

| Tecnologia | Versão ou informação |
|---|---|
| Java | 17 (versão configurada no projeto) |
| Spring Boot | 4.0.9 |
| Spring Data JPA | Gerenciado pelo Spring Boot |
| Spring Security | Gerenciado pelo Spring Boot |
| Spring Validation | Gerenciado pelo Spring Boot |
| Hibernate | Gerenciado pelo Spring Boot |
| React | 19.3.1 |
| React DOM | 19.3.1 |
| Vite | 8.3.6 |
| Bootstrap | 5.3.9 |
| Lucide React | 1.76.0 |
| MySQL | 8.0.42 no ambiente de desenvolvimento; 8.4.13 no ambiente de produção |
| ZXing | 3.5.4 |
| SpringDoc OpenAPI | 3.0.3 |
| Maven Wrapper | 3.3.4 |
| JavaScript, HTML e CSS | Utilizados no desenvolvimento do frontend |
| Git e GitHub | Controle de versão e repositório |
| Visual Studio Code | Ambiente de desenvolvimento |
| MySQL Workbench | Ferramenta opcional para administração do banco local |

O projeto configura o Java 17 como versão de compilação. No ambiente publicado do Railway, os logs de inicialização registraram o uso do Java 21.

---

## 🗄️ 7. Arquitetura e banco de dados

A aplicação é organizada em três partes:

1. **Frontend:** apresenta as telas, os formulários e os recursos de navegação. Foi desenvolvido com React e Vite.
2. **Backend:** disponibiliza a API REST, realiza a autenticação, executa as regras de negócio e controla a comunicação com o banco. Foi desenvolvido com Java e Spring Boot.
3. **Banco de dados:** utiliza MySQL para armazenar as informações do sistema.

O banco possui cinco tabelas principais:

| Tabela | Finalidade |
|---|---|
| `USUARIO` | Armazena os dados cadastrais, o vínculo, o CPF/CGU e o código de barras dos usuários. |
| `CHAVE` | Armazena a identificação dos armários e a situação das chaves. |
| `OPERADOR` | Armazena os dados de acesso e o perfil dos operadores. |
| `MOVIMENTACAO` | Registra os empréstimos, as devoluções e os responsáveis pelas operações. |
| `DOCUMENTO_USUARIO` | Armazena as referências aos documentos enviados nos cadastros, quando aplicável, especialmente os comprovantes dos alunos. |

A tabela `MOVIMENTACAO` mantém os dados do empréstimo e as informações da devolução, permitindo consultar o histórico e identificar os responsáveis pelas operações.

### Scripts SQL

O repositório contém os seguintes arquivos:

- **`database/schema.sql`:** script de criação da estrutura das cinco tabelas do banco de dados (`chave`, `documento_usuario`, `movimentacao`, `operador` e `usuario`).
- **`database/ALTERAR_TABELA_MOVIMENTACAO_ATRASO.sql`:** script complementar para atualização de estruturas antigas relacionadas às movimentações.

O arquivo `schema.sql` contém a estrutura do banco, mas não inclui uma carga de dados iniciais de demonstração.

> **Atenção:** o `schema.sql` possui comandos `DROP TABLE IF EXISTS`. Ele deve ser executado somente em um banco vazio ou descartável. Não execute esse arquivo novamente em um banco que contenha dados que precisam ser preservados, pois as tabelas existentes poderão ser removidas.

O script complementar de alteração também deve ser utilizado somente quando houver necessidade de atualizar uma estrutura antiga, após verificar a situação do banco.

---

## 🚀 8. Instalação e execução local

### 8.1. Pré-requisitos

- Git instalado;
- Node.js e npm em versões compatíveis com o Vite utilizado;
- JDK 17;
- MySQL 8 ou compatível;
- MySQL Workbench (opcional);
- Navegador atualizado.

O backend possui Maven Wrapper, portanto não é necessário instalar o Maven separadamente.

### 8.2. Clonar o repositório

Abra um terminal e execute:

```bash
git clone --branch master https://github.com/tiffsant/biblioteca_conectada.git
cd biblioteca_conectada
```

O código-fonte completo está organizado na branch `master` do repositório.

### 8.3. Criar e preparar o banco de dados

1. Inicie o servidor MySQL local.
2. Crie um banco de dados chamado `biblioteca_conectada`.
3. Abra o MySQL Workbench e selecione o banco criado.
4. Abra o arquivo `database/schema.sql` e execute o script para criar as tabelas.
5. Caso esteja utilizando uma estrutura antiga, verifique se há necessidade de executar o script complementar de atualização.

Para criar o banco pelo MySQL Workbench, também é possível executar:

```sql
CREATE DATABASE biblioteca_conectada
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

**Importante:** execute o `schema.sql` somente no banco vazio criado para a instalação local. Não utilize esse procedimento sobre o banco de produção ou sobre um banco que contenha dados que devam ser preservados, pois o script contém comandos `DROP TABLE IF EXISTS`.

### 8.4. Configurar o backend

Na pasta:

`backend/src/main/resources/`

Crie o arquivo local:

`application-local.properties`

Configure a conexão com o MySQL:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/biblioteca_conectada
spring.datasource.username=SEU_USUARIO
spring.datasource.password=SUA_SENHA
```

Substitua `SEU_USUARIO` e `SUA_SENHA` pelas credenciais do MySQL instalado no computador.

O projeto utiliza o perfil `local` por padrão quando nenhum outro perfil é definido. O arquivo `application-local.properties` permite configurar as informações específicas desse ambiente.

**Atenção:** esse arquivo contém configurações locais e não deve ser enviado ao GitHub.

### 8.5. Iniciar o backend

Abra um terminal na pasta `backend`.

**Windows — PowerShell:**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**

```bash
./mvnw spring-boot:run
```

O backend será iniciado localmente no endereço:

`http://localhost:8080`

Mantenha esse terminal aberto durante a utilização do sistema.

### 8.6. Configurar e iniciar o frontend

Abra outro terminal na pasta `frontend`.

O repositório disponibiliza o arquivo `frontend/.env.example`, que pode ser utilizado como modelo de configuração.

No PowerShell, copie o arquivo de exemplo:

```powershell
Copy-Item .env.example .env.local
```

Confira se o arquivo `.env.local` contém o endereço do backend local:

```env
VITE_API_URL=http://localhost:8080
```

Instale as dependências:

```bash
npm install
```

Inicie o frontend:

```bash
npm run dev
```

O Vite apresentará no terminal o endereço local da aplicação, geralmente:

`http://localhost:5173`

Mantenha os terminais do backend e do frontend em execução durante a utilização local.

### 8.7. Comandos de verificação

Na pasta `frontend`, execute:

```bash
npm run lint
```

Para gerar a versão de produção do frontend:

```bash
npm run build
```

Na pasta `backend`, execute os testes automatizados:

**Windows — PowerShell:**

```powershell
.\mvnw.cmd clean test
```

Esses comandos permitem verificar a análise estática configurada no frontend, gerar a compilação de produção e executar os testes automatizados do backend.

---

## ☁️ 9. Configuração do ambiente publicado

A publicação do sistema utiliza serviços separados para o frontend, o backend e o banco de dados.

### Frontend — Vercel

- **Repositório:** `tiffsant/biblioteca_conectada`
- **Branch de publicação:** `master`
- **Diretório raiz:** `frontend`
- **Comando de build:** `npm run build`
- **Diretório de saída:** `dist`
- **Variável de ambiente:** `VITE_API_URL`, configurada para apontar para o backend publicado.

O arquivo `frontend/vercel.json` contém a configuração de redirecionamento necessária para permitir o acesso direto às rotas internas da aplicação, como `/cadastro`.

**Endereços de acesso:**

- **Sistema:** https://biblioteca-conectada.vercel.app/
- **Cadastro público:** https://biblioteca-conectada.vercel.app/cadastro

### Backend e banco de dados — Railway

- **Projeto:** `vigilant-alignment`
- **Serviço:** `biblioteca_conectada`
- **Diretório raiz do serviço:** `backend`
- **Perfil Spring ativo:** `prod`
- **Banco de dados:** MySQL do projeto Railway.
- **Variáveis de ambiente de conexão:** `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`.
- **Configuração de acesso do frontend:** `CORS_ALLOWED_ORIGINS`.
- **Diretório de documentos:** `DOCUMENTOS_DIR`.

O backend utiliza o diretório `/app/uploads/documentos` para armazenar os documentos enviados pelos formulários. No ambiente publicado, esse diretório está associado a um volume persistente para manter os arquivos armazenados.

As credenciais do banco de dados e os demais valores privados de configuração são mantidos nas variáveis de ambiente da hospedagem e não devem ser publicados no repositório.

---

## 📁 10. Estrutura do projeto

A estrutura principal do repositório está organizada da seguinte forma:

```text
biblioteca_conectada/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/biblioteca_conectada/backend/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       ├── entity/
│   │   │   │       ├── repository/
│   │   │   │       └── service/
│   │   │   └── resources/
│   │   └── test/
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
│
├── database/
│   ├── schema.sql
│   └── ALTERAR_TABELA_MOVIMENTACAO_ATRASO.sql
│
├── .gitignore
└── README.md
```

Arquivos locais de configuração, como `application-local.properties` e `.env.local`, não devem ser versionados.

---

## 🔎 11. Orientações para análise do código

Para compreender o funcionamento do sistema, recomenda-se seguir o fluxo entre frontend, backend e banco de dados.

| Diretório ou arquivo | Responsabilidade |
|---|---|
| `frontend/src/App.jsx` | Organização principal, navegação e controle das telas. |
| `frontend/src/pages/` | Páginas de cadastro, login, usuários, chaves, movimentações e relatórios. |
| `frontend/src/components/` | Componentes reutilizáveis da interface. |
| `frontend/src/styles/` | Estilos específicos das páginas. |
| `frontend/src/utils/` | Funções auxiliares e validações do frontend. |
| `frontend/src/main.jsx` | Ponto de entrada da aplicação React. |
| `backend/.../config/` | Configurações da aplicação, segurança e inicialização. |
| `backend/.../controller/` | Endpoints da API REST e entrada das requisições. |
| `backend/.../dto/` | Objetos utilizados na transferência de dados. |
| `backend/.../entity/` | Entidades relacionadas às tabelas do banco. |
| `backend/.../repository/` | Consultas e persistência dos dados. |
| `backend/.../service/` | Regras de negócio e operações do sistema. |
| `backend/src/main/resources/` | Configurações e recursos da aplicação. |
| `backend/src/test/` | Testes automatizados do backend. |
| `database/` | Scripts SQL de criação e atualização do banco. |

### Fluxo recomendado para leitura

1. Comece pelo `frontend/src/App.jsx` e pela pasta `frontend/src/pages/` para entender a navegação e as telas.
2. Identifique como as páginas enviam e recebem informações do backend.
3. Consulte os arquivos de `controller/` para localizar os endpoints responsáveis pelas operações.
4. Acompanhe os serviços em `service/` para compreender as validações e regras de negócio.
5. Consulte `repository/` e `entity/` para verificar como os dados são consultados e persistidos.
6. Compare as entidades com a estrutura definida em `database/schema.sql`.

Para uma verificação geral do projeto, utilize os comandos de lint, build e testes apresentados na seção de instalação e execução local.

---
