# 📚 Biblioteca Conectada

### Sistema de Identificação de Usuários e Controle de Chaves

*Projeto acadêmico — Análise e Desenvolvimento de Sistemas | ULBRA / CEULP.*

Sistema web desenvolvido para auxiliar na identificação dos usuários que frequentam a biblioteca e no controle dos empréstimos e das devoluções das chaves dos armários utilizados para guardar seus pertences.

## 📋 Funcionalidades

| Código | Funcionalidade |
|---|---|
| RF01 | Cadastro de alunos, professores, funcionários e visitantes. |
| RF02 | Emissão de carteirinhas digitais com dados de identificação e código de barras. |
| RF03 | Identificação de usuários por código de barras. |
| RF04 | Cadastro e gerenciamento das chaves dos armários. |
| RF05 | Registro de empréstimos com identificação do usuário e operador responsável. |
| RF06 | Registro de devoluções e identificação do operador responsável. |
| RF07 | Controle da situação das chaves. |
| RF08 | Armazenamento do histórico das movimentações. |
| RF09 | Autenticação dos operadores. |
| RF10 | Painel de controle com indicadores. |
| RF11 | Consulta e filtragem do histórico de movimentações. |
| RF12 | Relatórios de movimentações por período. |
| RF13 | Consulta e atualização dos usuários cadastrados. |
| RF14 | Validação para evitar cadastros duplicados por CPF/CGU. |

## 🛠️ Tecnologias utilizadas

| Tecnologia | Versão |
|---|---|
| Java | 17.0.12 |
| Spring Boot | 4.0.9 |
| Spring Data JPA | — |
| Spring Security | — |
| Hibernate | — |
| React | 19.3.1 |
| JavaScript | — |
| Vite | 8.3.6 |
| HTML e CSS | — |
| Lucide React | 1.76.0 |
| MySQL | 8.0.42 |
| ZXing | — |
| Maven Wrapper | 3.3.4 |
| Git e GitHub | — |
| Visual Studio Code | — |
| MySQL Workbench | — |

## 👥 Perfis de acesso

| Perfil | Permissões |
|---|---|
| **Usuário da biblioteca** | Realiza o cadastro público e recebe sua identificação digital. Não acessa as telas administrativas. |
| **Equipe da Biblioteca** | Realiza o atendimento e as operações de gerenciamento de usuários, chaves, empréstimos, devoluções e consultas. |
| **Administrador** | Possui acesso às funcionalidades administrativas, incluindo todas as disponibilizadas à equipe da biblioteca. |

## ⚙️ Regras de negócio principais

- **Identificação:** os usuários são cadastrados conforme seu tipo de vínculo, com identificação por CPF/CGU e código de barras.
- **Carteirinha digital:** apresenta os dados de identificação, vínculo institucional, logotipo e código de barras.
- **Empréstimos:** cada operação registra o usuário, a chave, a data, o horário e o operador responsável.
- **Disponibilidade:** uma chave emprestada não pode ser utilizada em outro empréstimo enquanto houver uma movimentação em aberto.
- **Devoluções:** registram a data, o horário e o operador responsável, preservando os dados do empréstimo original.
- **Pendências:** o sistema identifica chaves não devolvidas e mantém seus registros para consulta.
- **Situação das chaves:** Disponível, Emprestada e Não devolvida.
- **Rotina automática:** às 21h45, o backend identifica empréstimos sem devolução e atualiza a situação correspondente.
- **Fuso horário:** as operações de data e horário utilizam `America/Araguaina`.
- **Integridade:** o backend realiza validações para evitar inconsistências nos cadastros e nas movimentações.

## 🌐 Acesso ao sistema

A aplicação pode ser acessada pela internet após sua publicação, sem necessidade de instalação.

| Recurso | Endereço |
|---|---|
| 💻 Sistema Biblioteca Conectada | [LINK DA PUBLICAÇÃO] |
| 📝 Cadastro público | [LINK DA PUBLICAÇÃO]/cadastro |
| ⚙️ API do backend | [LINK DA API] |
| 📦 Repositório GitHub | [LINK DO REPOSITÓRIO] |

**Hospedagem prevista:**

- **Vercel:** frontend desenvolvido com React e Vite.
- **Railway:** backend desenvolvido com Spring Boot e banco de dados MySQL.

*Substitua os campos pelos endereços reais após a publicação.*

## 🔐 Acesso de demonstração

**Equipe da Biblioteca — Conta de demonstração**

| Campo | Credencial |
|---|---|
| Usuário | `demo.biblioteca` |
| Senha | `Biblioteca@2026` |

As credenciais estão configuradas para preenchimento na tela de login, permitindo demonstrar o acesso ao sistema.

**Atenção:** para utilizar a conta na avaliação, confirme que o operador correspondente está cadastrado no banco de dados e que a autenticação funciona pela API `GET /api/operadores/me`.

## 🚀 Instalação e execução local

### Pré-requisitos

- Git.
- Node.js e npm compatíveis com a versão do Vite utilizada.
- JDK 17.
- MySQL 8.
- MySQL Workbench (opcional).
- Navegador atualizado.

O projeto já inclui o **Maven Wrapper**, portanto não é necessário instalar o Maven separadamente.

### 1. Clonar o projeto

```bash
git clone [LINK DO REPOSITÓRIO]
cd "Biblioteca Conectada"
```

Substitua o endereço pelo link do repositório e ajuste a pasta conforme o nome utilizado no GitHub.

### 2. Preparar o banco de dados

1. Inicie o MySQL.
2. Crie o banco `biblioteca_conectada`.
3. Execute o script `database/schema.sql`.
4. Execute os scripts complementares de atualização quando necessários.

### 3. Configurar o backend

Crie o arquivo local `backend/src/main/resources/application-local.properties` e configure a conexão com seu MySQL:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/biblioteca_conectada
spring.datasource.username=SEU_USUARIO
spring.datasource.password=SUA_SENHA
```

Utilize as credenciais do seu banco local. Esse arquivo não deve ser publicado no GitHub.

### 4. Iniciar o backend

Abra um terminal na pasta `backend`.

**Windows (PowerShell):**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**

```bash
./mvnw spring-boot:run
```

O backend será iniciado localmente em:

`http://localhost:8080`

### 5. Iniciar o frontend

Em outro terminal, abra a pasta `frontend`:

```bash
npm install
```

Crie o arquivo local `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8080
```

Inicie a aplicação:

```bash
npm run dev
```

O Vite apresentará o endereço para acessar o sistema, geralmente:

`http://localhost:5173`

**Importante:** mantenha os terminais do backend e do frontend em execução durante a utilização do sistema.

### Comandos adicionais

**Gerar a versão de produção:**

```bash
npm run build
```

**Executar a verificação de código:**

```bash
npm run lint
```

## 🗄️ Banco de dados

O sistema utiliza MySQL, com o banco `biblioteca_conectada`.

**Principais entidades:**

- **USUARIO:** dados cadastrais e identificação dos usuários.
- **CHAVE:** identificação dos armários e situação das chaves.
- **OPERADOR:** identificação e dados dos responsáveis pelas operações.
- **MOVIMENTACAO:** registros de empréstimos, devoluções e operadores responsáveis.
- **DOCUMENTO_USUARIO:** documentos associados aos cadastros dos alunos apenas.

Os scripts SQL de criação e atualização estão organizados na pasta `database`.

## 📁 Estrutura do projeto

```text
Biblioteca Conectada/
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
│   └── package.json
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

## 🔎 Organização do código

| Diretório / Arquivo | Responsabilidade |
|---|---|
| `frontend/src/App.jsx` | Organização principal e navegação das telas. |
| `frontend/src/pages/` | Páginas e funcionalidades do sistema. |
| `frontend/src/components/` | Componentes reutilizáveis da interface. |
| `frontend/src/styles/` | Estilos visuais. |
| `frontend/src/utils/` | Funções auxiliares e validações. |
| `backend/.../config/` | Configurações da aplicação e segurança. |
| `backend/.../controller/` | Endpoints da API REST. |
| `backend/.../dto/` | Objetos de transferência de dados. |
| `backend/.../entity/` | Entidades do banco de dados. |
| `backend/.../repository/` | Consultas e persistência dos dados. |
| `backend/.../service/` | Regras de negócio e operações do sistema. |
| `database/` | Scripts SQL do banco de dados. |

## 🔒 Observações de segurança

- O cadastro público é acessado pela rota `/cadastro`, sem necessidade de login de operador.
- As demais funcionalidades exigem autenticação.
- A API utiliza autenticação HTTP Basic no fluxo de login.
- As operações dependem da disponibilidade do backend e do banco de dados.

---

**📚 Biblioteca Conectada**

*Projeto Tecnológico em Desenvolvimento de Sistemas*

ULBRA / CEULP — Análise e Desenvolvimento de Sistemas.