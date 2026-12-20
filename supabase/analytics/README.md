# KvizToGo Special statistika

Na projektu su primijenjeni redom `special-client.sql`, `special-group.sql` i `special-reporting.sql` pod migracijom `wire_ktg_special_quiz_statistics`. Predložak u `../staged/` iz prethodne faze nije primijenjen. Funkcija `ktg-group-quiz` zadržava prethodnu autorizaciju, medije i uređivanje odgovora tijekom kruga.

- `procjena`, `izbaci_uljeza` i `pub_quiz` koriste zajedničke tablice `quiz_plays` i `quiz_answers`, uz zaseban način igre. Dnevni prikaz ima posebne brojače; opći i prikaz po načinu obuhvaćaju i nove zapise.
- Procjena, Izbaci uljeza i solo pub šalju samo nove ili izmijenjene odgovore iz privremenog lokalnog reda. Potvrđeni se zapisi ne šalju opet. Neuspjeli ostaju za sljedeći pokušaj. Podaci se ne prebacuju između različitih prijava niti s gosta na prijavljeni račun.
- Grupni kviz koristi stvarne odgovore iz sobe. Izmjena odgovora nije nova stavka; obrisani odgovor ne ulazi u rezultat. Otkucavanje vremena ne ovisi o otvorenosti završnog zaslona: cron označava postojeće aktivne partije završenima. Stare probne sobe prije aktivacije nisu obuhvaćene.
- Aktivno vrijeme preglednika i razmaci između stvarnih predaja u grupi ne uključuju pauze od pet minuta ili dulje. Za pojedinačni odgovor sprema se izmjereno vrijeme samo kad postoji početna točka. Fizički gledatelji ne broje se kao igrači.

Migracija `count_ktg_special_question_views_separately` iz `special-views.sql` dodaje zasebno brojanje prikazanih pitanja, čuva kompatibilnost starih klijenata te veže posjetitelja grupnog kviza uz isti anonimni identifikator preglednika kad je dostupan. Jedna soba ne pripisuje raniju gostujuću igru prijavljenom korisniku.
