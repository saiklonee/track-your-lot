-- One row that remembers when the demo was last reset, so that a reset is
-- possible only once a minute, however many servers are running.
create table demo (
  only_row boolean primary key default true check (only_row),
  last_reset_at timestamptz not null default '-infinity'
);

insert into demo default values;
