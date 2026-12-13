CREATE TABLE addresses (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name varchar(120) NOT NULL,
    district varchar(120) NOT NULL,
    city varchar(120) NOT NULL
);

CREATE INDEX addresses_user_id_idx ON addresses(user_id);
