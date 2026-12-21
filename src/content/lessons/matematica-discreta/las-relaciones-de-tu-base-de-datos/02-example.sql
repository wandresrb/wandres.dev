create table sigue (
  seguidor_id bigint not null references usuario(id),
  seguido_id  bigint not null references usuario(id),
  primary key (seguidor_id, seguido_id)
);
