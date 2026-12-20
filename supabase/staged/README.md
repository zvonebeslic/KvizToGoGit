> Arhiva prve faze. Nemoj pokretati ovaj SQL na produkciji; primijenjena verzija je u `../analytics/`.

# KvizToGo Special: faza 2 (nije uključena)
 
GitHub Pages ne mijenja Supabase. Procjena, Izbaci uljeza i završene solo partije u ovoj fazi čuvaju ograničen lokalni red, odvojen po računu/gostu. Profil pribraja dostupne lokalne i postojeće udaljene zapise samo jednom po sesiji. Lokalni red nije trajna povijest na svim uređajima.
 
Prije aktivacije:
 
1. Na staging bazi provjeriti SQL ograničenja, vlastite SELECT politike, anon/registrirane zapise i transakciju za ponovljen grupni rezultat. Ne koristiti staru rubriku kao zamjenski način rada.
2. Dovršiti i testirati slanje lokalnog reda po sesiji: isto korisničko ime/ID nije dovoljno bez aktualne autorizacije; ponovljeni zahtjevi ne smiju duplicirati odgovore ni zbrojeve. Goste ne pripisivati naknadno drugom računu. Ne brisati lokalni zapis prije potvrde.
3. Nakon odobrenja objaviti funkciju `ktg-group-quiz` s vremenom aktivacije `KTG_PUB_ANALYTICS_FROM` (ISO UTC). Grupni zapis nastaje nakon zaključenja i ponovnog zahtjeva za stanje završene sobe. Za sobe koje nitko ne otvori nakon završetka treba dovršiti konzistentnu periodičnu obradu; ne računati probne sobe prije vremena aktivacije.
4. Usporediti po jedan stvarni krug kao prijavljeni igrač i kao gost te ukupan broj i vrijeme u profilu i općoj statistici. Za grupu jedan poslani odgovor na pitanje broji se jednom; dijelom točan odgovor s bodovima broji se kao točan. Vrijeme grupe je procjena iz razmaka između poslanih odgovora kraćih od pet minuta, ne cijelo zakazano trajanje sobe.
