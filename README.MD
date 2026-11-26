# 📚 Biblioteca Conectada

## Sistema de Identificação de Usuários e Controle de Chaves

*Projeto acadêmico — Análise e Desenvolvimento de Sistemas | ULBRA.*

A Biblioteca Conectada é um sistema web desenvolvido para auxiliar na identificação dos usuários da biblioteca universitária e no controle dos empréstimos e das devoluções das chaves dos armários utilizados para guardar seus pertences.

A aplicação reúne o cadastro de alunos, professores, funcionários e visitantes, a emissão de carteirinhas digitais, o gerenciamento das chaves e o registro das movimentações realizadas pela equipe da biblioteca.

---

## 🌐 1. Acesso ao sistema

A aplicação está publicada na internet e pode ser acessada por meio de um navegador, sem necessidade de instalação no computador do usuário.

| Recurso | Endereço |
|---|---|
| 💻 Sistema Biblioteca Conectada | [https://biblioteca-conectada.vercel.app](https://biblioteca-conectada.vercel.app) |
| 📝 Cadastro público | [https://biblioteca-conectada.vercel.app/cadastro](https://biblioteca-conectada.vercel.app/cadastro) |
| ⚙️ API do backend | [https://bibliotecaconectada-production.up.railway.app](https://bibliotecaconectada-production.up.railway.app) |
| 📦 Repositório GitHub | [https://github.com/tiffsant/biblioteca_conectada](https://github.com/tiffsant/biblioteca_conectada) |

### Hospedagem

- **Vercel:** hospedagem do frontend desenvolvido com React e Vite.
- **Railway:** hospedagem do backend desenvolvido com Java e Spring Boot.
- **Railway MySQL:** banco de dados utilizado para armazenar os cadastros, as chaves, os operadores e as movimentações.

O endereço da API é destinado à comunicação entre o frontend e o backend. Para utilizar o sistema, acesse o endereço principal da aplicação.

**Cadastro público:** o formulário está previsto para acesso pela rota `/cadastro`, sem necessidade de autenticação de operador. A configuração de redirecionamento das rotas internas da aplicação SPA deve permanecer no arquivo `frontend/vercel.json`. O acesso direto a essa rota deverá ser confirmado após a publicação dessa configuração na Vercel.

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

A tabela apresenta as funcionalidades previstas no projeto. A implementação de cada requisito deve ser considerada em conjunto com os testes realizados, pois a existência de uma tela ou de uma rota não significa, por si só, que todos os fluxos estejam validados em produção.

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
| MySQL | 8.0.42 no ambiente de exportação; 8.4.13 no ambiente de produção |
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

A tabela de movimentações mantém o registro original do empréstimo e suas informações de devolução. Dessa forma, é possível consultar o histórico e identificar os responsáveis por cada operação.

### Scripts SQL

O arquivo `database/schema.sql` contém a estrutura das tabelas utilizadas pelo sistema.

**Importante:** esse script contém comandos `DROP TABLE IF EXISTS`. Portanto, deve ser executado somente em um banco de dados vazio ou descartável. Não execute novamente esse arquivo no banco de produção, pois ele pode apagar tabelas e registros existentes.

O arquivo `database/ALTERAR_TABELA_MOVIMENTACAO_ATRASO.sql` é complementar e destinado à atualização de estruturas antigas, quando necessário. Não deve ser executado indiscriminadamente em bancos que já possuem a estrutura atualizada.

---

## 🚀 8. Instalação e execução local

### 8.1. Pré-requisitos

- Git instalado.
- Node.js e npm em versões compatíveis com o Vite utilizado.
- JDK 17.
- MySQL instalado e em execução.
- MySQL Workbench (opcional).
- Navegador atualizado.

O backend possui Maven Wrapper, portanto não é necessário instalar o Maven separadamente.

### 8.2. Clonar o repositório

Abra um terminal e execute:

```bash
git clone https://github.com/tiffsant/biblioteca_conectada.git
cd biblioteca_conectada
```

### 8.3. Preparar o banco de dados

1. Inicie o MySQL local.
2. Crie um banco de dados chamado `biblioteca_conectada`.
3. Execute o arquivo `database/schema.sql` em um banco vazio.
4. Caso esteja utilizando uma estrutura antiga, confira se existe necessidade de executar o script complementar de atualização.

Não importe o script de criação sobre um banco que já contenha dados que devam ser preservados.

### 8.4. Configurar o backend

Crie o arquivo local:

`backend/src/main/resources/application-local.properties`

Configure a conexão com o MySQL local:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/biblioteca_conectada
spring.datasource.username=SEU_USUARIO
spring.datasource.password=SUA_SENHA
```

Substitua os valores pelas credenciais do MySQL instalado no computador.

Esse arquivo contém informações locais e não deve ser enviado ao GitHub.

### 8.5. Iniciar o backend

Abra um terminal na pasta `backend`.

**Windows (PowerShell):**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**

```bash
./mvnw spring-boot:run
```

O backend será iniciado localmente no endereço:

`http://localhost:8080`

### 8.6. Configurar e iniciar o frontend

Abra outro terminal na pasta `frontend`.

Instale as dependências:

```bash
npm install
```

Crie o arquivo local `frontend/.env.local` com o endereço do backend:

```env
VITE_API_URL=http://localhost:8080
```

Inicie o frontend:

```bash
npm run dev
```

O Vite apresentará no terminal o endereço local da aplicação, geralmente:

`http://localhost:5173`

Mantenha os terminais do backend e do frontend em execução durante a utilização local.

### 8.7. Comandos de verificação

Para gerar a versão de produção do frontend:

```bash
npm run build
```

Para executar os testes do backend no Windows:

```powershell
.\mvnw.cmd clean test
```

---

## ☁️ 9. Configuração do ambiente publicado

A publicação utiliza a separação entre frontend e backend.

### Frontend — Vercel

- **Repositório:** `tiffsant/biblioteca_conectada`
- **Branch:** `master`
- **Diretório raiz:** `frontend`
- **Comando de build:** `npm run build`
- **Diretório de saída:** `dist`
- **Variável de ambiente:** `VITE_API_URL`, apontando para o endereço público do backend.

A configuração de redirecionamento das rotas da aplicação SPA deve permanecer no arquivo `frontend/vercel.json`, para permitir o acesso direto a endereços como `/cadastro`.

### Backend e banco de dados — Railway

- **Diretório raiz do serviço backend:** `backend`
- **Perfil Spring ativo:** `prod`
- **Banco de dados:** MySQL do próprio projeto Railway.
- **Variáveis de ambiente utilizadas na conexão:** `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`.
- **Comunicação com o frontend:** `CORS_ALLOWED_ORIGINS`.
- **Diretório de documentos:** `DOCUMENTOS_DIR`.

O backend está configurado para utilizar o diretório `/app/uploads/documentos` para os documentos enviados pelo cadastro. Um volume persistente de 500 MB foi anexado ao serviço, e a variável `DOCUMENTOS_DIR` foi configurada com esse caminho.

As senhas e demais valores privados de configuração são mantidos nas variáveis do ambiente de hospedagem e não devem ser publicados no repositório.

### Dados disponíveis no ambiente de produção

Na implantação inicial, foram criadas as cinco tabelas do banco e preservados os quatro registros de operadores existentes.

Não foram importados cadastros de usuários, chaves ou movimentações de demonstração.

Para testar o fluxo completo, é necessário realizar um cadastro pelo formulário público e cadastrar as chaves pela área autenticada antes de registrar empréstimos e devoluções.

---

## 📁 10. Estrutura do projeto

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
│   ├── index.html
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/biblioteca_conectada/backend/
│   │       │       ├── config/
│   │       │       ├── controller/
│   │       │       ├── dto/
│   │       │       ├── entity/
│   │       │       ├── repository/
│   │       │       └── service/
│   │       └── resources/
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

---

## 🔎 11. Organização do código

| Diretório ou arquivo | Responsabilidade |
|---|---|
| `frontend/src/App.jsx` | Organização principal, navegação e controle de acesso às telas. |
| `frontend/src/pages/` | Páginas de cadastro, login, usuários, chaves, movimentações e relatórios. |
| `frontend/src/components/` | Componentes reutilizáveis da interface. |
| `frontend/src/styles/` | Estilos específicos das páginas. |
| `frontend/src/utils/` | Funções auxiliares e validações. |
| `backend/.../config/` | Configurações da aplicação, segurança e inicialização. |
| `backend/.../controller/` | Endpoints da API REST. |
| `backend/.../dto/` | Objetos utilizados na transferência de dados. |
| `backend/.../entity/` | Entidades relacionadas às tabelas do banco. |
| `backend/.../repository/` | Consultas e persistência dos dados. |
| `backend/.../service/` | Regras de negócio e operações do sistema. |
| `database/` | Scripts SQL de criação e atualização do banco. |

---

## 🔒 12. Observações de segurança

- O cadastro público é restrito à operação de criação de usuários prevista no sistema.
- As consultas, atualizações e demais operações administrativas exigem autenticação.
- As senhas dos operadores são armazenadas utilizando codificação BCrypt.

---

