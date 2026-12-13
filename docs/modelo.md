# Modelo da Parte 1

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : possui
    USERS ||--o{ ENROLLMENTS : registra
    COURSES ||--o{ ENROLLMENTS : recebe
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
```

`enrollments` liga usuários e cursos N×N. A chave primária composta evita duplicação. A exclusão do usuário remove seus endereços e matrículas, e a exclusão de um curso remove suas matrículas. `schema_migrations` registra as migrations SQL já aplicadas.
