# Modelo de dados

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : possui
    USERS ||--o{ ENROLLMENTS : registra
    COURSES ||--o{ ENROLLMENTS : recebe
    COURSES ||--o{ MESSAGES : "sala do chat"
    USERS ||--o{ MESSAGES : envia
    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password "hash bcrypt"
        text photo "nome do arquivo no volume"
    }
    ADDRESSES {
        int id PK
        int user_id FK
        varchar name
        varchar district
        varchar city
    }
    COURSES {
        int id PK
        varchar name
        varchar professor
    }
    ENROLLMENTS {
        int user_id PK, FK
        int course_id PK, FK
    }
    MESSAGES {
        int id PK
        int course_id FK
        int user_id FK
        varchar text
        timestamptz created_at
    }
```

- **1×N:** `users` → `addresses` (os endereços de cada usuário) e `courses` → `messages` (cada curso é uma sala do chat).
- **N×N:** `users` ↔ `courses` pela tabela pivot `enrollments`, que tem Model próprio (`EnrollmentModel`). A chave primária composta evita matrícula duplicada. Só quem está matriculado entra na sala do curso.
- **Imagem:** `users.photo` guarda o nome do arquivo salvo no `uploads-volume`.

A exclusão do usuário remove seus endereços, matrículas e mensagens; a exclusão de um curso remove suas matrículas e mensagens. `schema_migrations` registra as migrations SQL já aplicadas. O índice `users` do Elasticsearch guarda só `id`, `name` e `email`.
