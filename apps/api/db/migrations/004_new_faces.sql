-- The faces became pictures with other names. Everyone gets the one that is most like their old one.
update people
set face = case face
  when 'cap' then 'crop'
  when 'scarf' then 'ginger'
  when 'beard' then 'waves'
  when 'bob' then 'fringe'
  when 'glasses' then 'stubble'
  when 'braid' then 'shag'
  when 'turban' then 'pink'
  when 'curls' then 'ginger'
  when 'bun' then 'blue'
  else face
end;
