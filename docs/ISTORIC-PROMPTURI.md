# Istoricul prompturilor: cum a fost construit Banutz

Acestea sunt mesajele de dezvoltare a produsului pe care Anne le-a scris lui Claude Code, în ordine, de la prima idee până la aplicația de azi. Au fost scrise în engleză și sunt traduse aici în română, ușor scurtate. Am lăsat deoparte mesajele despre publicare, găzduire și organizare, ca și pe cele pur tehnice („dă-mi linkul”, „stai”, erori lipite din terminal).

Nicio linie de cod nu a fost scrisă de mână. Fiecare pas a fost o conversație: descrii ce vrei, Claude Code construiește, tu verifici și ceri mai departe.

**Cum să folosești lista:** copiază un prompt, adaptează-l la ideea ta și pune-l în terminal după ce pornești `claude`.

---

## 1. Ideea

1. „Vreau să fac o aplicație care să mă ajute să-mi fac bugetul pe următoarele 3 luni. Spune-mi pas cu pas cum să lucrez și ce funcții să lansez primele.”
2. „Ghidează-mă prin construcție și pune-mi întrebări despre cum ar trebui să funcționeze aplicația. Sunt aici cu studenții și vor să contribuie împreună la structura ei. Dă-mi cinci întrebări la care trebuie să răspundem ca să construim prima funcție și primul MVP.”
3. „Aplicația va fi pentru studenți.”
4. „Recomandă-mi cum să împart bugetul. Vreau să văd și ce mai există acum pe piață.”
5. „Problema pe care o rezolvă: aveam multe notițe împrăștiate, în mai multe locuri. Vreau să adun toate cheltuielile într-o singură aplicație, ca să-mi optimizez bugetul și să cheltui mai eficient.”
6. „Vreau drag-and-drop pentru fișierele pe care le export din bancă, de pe telefon sau de pe laptop, ca să-mi analizez cheltuielile și comportamentul de cheltuire.”
7. „Deocamdată lucrăm cu date de test, dar păstrăm drag-and-drop-ul pentru mai târziu.”
8. „Vreau un obiectiv mai mare, setat de utilizator. Aplicația să calculeze singură cât trebuie pus deoparte, în funcție de bugetul lunar.”

## 2. Prima versiune care merge

9. „Vreau să meargă și vreau să o testezi. Spune-mi dacă trebuie să o rulăm local. Nu avem extrase reale, așa că folosim date de test. O vreau complet funcțională.”
10. „Depanează până merge pentru mine.”
11. „Vreau doar să trag datele de test, să meargă, să-mi analizeze comportamentul de cheltuire și să-mi spună ce fel de cheltuitor sunt.”
12. „Vreau o împărțire completă a cheltuielilor lunare: mâncare, benzină, cumpărături din impuls, utilități, chirie, poate și animalul de companie. Și un grafic plăcintă pe categoriile astea.”
13. „Generează o factură de test de 600 de lei pentru curent, în PDF, și salveaz-o în Downloads.”
14. „Am pus factura cu datele de test. Ai făcut actualizările?”

## 3. Design și joc

15. „Aplică stilul de gamificare Duolingo acestei aplicații.”
16. „Fă-o ca un joc și simplifică primul ecran. Vreau să fie ușor de navigat și interactivă.”
17. „Caută în skill-urile mele de design UI și UX și alege-le pe cele mai potrivite. Păstrează direcția gamificată, cât mai fluidă și atractivă. O vor folosi studenți, deci trebuie să fie distractivă, captivantă și foarte colorată.”
18. „Aplică skill-urile de design UI și UX pe care le avem salvate, înainte să mergem mai departe.”
19. „Finalizează designul.”
20. „Vreau ca zona de obiectiv să fie un joc, ca o hartă sau ca Monopoly. Cu bară de progres, notificări și efecte sonore.”
21. „Am nevoie și de o mascotă care merge și e amuzantă. Poate o pisică, dar una morocănoasă. Când economisești, să se audă «ding dong»; când cheltui prea mult, să se uite în buzunar.”
22. „Îmi plac culorile pastel, dar păstrează contrastul dintre text și fundal.”
23. „Fă mascota moale, rotunjită și finisată, ca o jucărie de pluș.”
24. „Arată-mi stările lui Banutz: fericit, trist, susținător, «poți!», «stai așa!».”
25. „Testul nu e destul de clar. «Echilibrat»: ce înseamnă, de fapt?”

## 4. Logica, sursele și datele

26. „Testează logica aplicației.”
27. „Ce ar trebui să verific ca aplicația să fie mai bună, mai prietenoasă, să arate excelent și să fie funcțională? Poate merge chiar dacă rulează local?”
28. „Am primit ieri o întrebare: e funcțională de-adevăratelea? Va merge cu utilizator și parolă? Cum ar funcționa login-ul?”
29. „Uite o aplicație de buget din magazin. Ia de acolo funcții, fluxuri și idei despre drumul utilizatorului.” Apoi: „Hai să implementăm ce fac ei bine.”
30. „Hai să facem un experiment: ia două sau trei facturi reale de pe laptopul meu și analizează tranzacțiile. Vreau să mă asigur că studenții primesc rezultate relevante.”
31. „Aplicația să pună singură fiecare cheltuială într-o categorie. Unele nu le va recunoaște, dar categoriile să se adapteze tranzacțiilor. Apoi o analiză a tiparelor de comportament. Profilul să se bazeze pe cadrele psihometrice cele mai cunoscute. Apoi proiecția: tu peste 5 și peste 10 ani.”
32. „Asigură-te că logica profilului e corectă, testată și folosită deja de alte aplicații. Nu inventată, nu halucinată. Și fă navigarea impecabilă.”
33. „Zona de obiectiv să calculeze singură ce pun deoparte în zona de cheltuieli.”

## 5. Mesajul și viitorul

34. „Economisim ca să creștem, nu doar ca să economisim. Ăsta să fie mesajul principal.”
35. „Mantra aplicației: nu economisim pentru că iubim lipsa, ci ca să devenim cheltuitori mai buni azi și investitori mai buni mai târziu. Vreau să le dau și o perspectivă despre investiții.”
36. „«Nu acționa niciodată din lipsă» să fie unul dintre mesajele principale. Și: «Cum cheltui, așa trăiești. Deciziile mici de azi sunt viața ta de mâine.»”
37. „Hai să alegem întâi mesajele și identitatea. Apoi versiunea în română, care trebuie să sune natural. Tagline: «Save to Grow».”
38. „Vreau să le dau speranță: o proiecție pe 5 sau 10 ani, dacă obiceiurile sunt bune. Vreau legătura dintre acțiunile mici de zi cu zi și cum vor trăi.”
39. „Tu în 5 și 10 ani să fie o secțiune separată, în meniul din stânga. Să-i spunem «Future You».”
40. „«Spending now» în loc de «Spending».”
41. „Aici trebuie să pot alege între cele două scenarii, ilustrate cu doi copaci sau doi săculeți cu bani.”

## 6. Numele și logoul

42. „Pisica se numește Banutz. Numește aplicația Banutz.”
43. „Primul A din nume să fie o monedă. Hai să vedem variante de logo.”
44. „Varianta cu moneda și A-ul mare e ok, dar păstrează fontul de acum.”
45. „Adaugă «Be an Investor» în meniul din stânga, ca funcție nouă care urmează.”

## 7. Funcții noi

46. „Adaugă o funcție de poză: când cineva vrea să adauge o cumpărătură, face o poză etichetei și produsului, iar prețul se completează singur. De exemplu, la Zara fac o poză etichetei.”
47. „Să fie anunțată în aplicație ca funcție nouă și urcată în repo.”
48. „Pisica să fie prezentă pe tot site-ul, nu doar pe prima pagină, cu starea zilei. Dar nu poate fi tristă la obiectiv sau la investiții, acolo e despre viitor. Într-o zi bună, pune pisica peste tot, să-i încurajeze.”
49. „Când atingi un prag sau pui bani deoparte, fă-o mai festivă: să plouă cu pisici, câini și bani, cu efect sonor.”
50. „Majoritatea studenților o vor folosi pe telefon: optimizează totul pentru mobil, cu skill-urile de UI/UX. Să fie fluidă, frumoasă, distractivă, cu efecte sonore, mai ales la scanare.”
51. „Scanarea trebuie să citească prețul și moneda. Dacă nu poate citi, utilizatorul să poată scrie prețul, cu poza alături.”
52. „Pisica ce traversează ecranul e mereu supărată, e enervant. Să apară mai rar.”
53. „Zona de obiectiv să fie personalizabilă: harta să fie definită de obiectivul fiecăruia, nu fixă. Și să-i invite pe utilizatori: «Hei, ai un obiectiv?»”
54. „Să fie clar că datele sunt doar de exemplu, ca să înțeleagă cum funcționează. Când cineva își încarcă datele, aplicația lucrează doar pe datele lui.”
55. „Pune o politică de confidențialitate pe site.”
56. „Ce limite au acum la încărcarea fișierelor, PDF-uri și altele? Nu vreau să se strice aplicația.”
57. „Pe lângă șabloanele de obiective, utilizatorii să-și poată adăuga sau personaliza propriul obiectiv.”
58. „Analizează pagina de cheltuieli și asigură-te că navigarea e simplă și utilizatorii înțeleg ce au de făcut. Îmi încarc tranzacțiile pe o lună și aștept un raport: cum cheltui și ce ar trebui să ajustez. Nu vreau să mă încurce datele de exemplu după ce am pus datele mele reale.”
59. „Vreau pop-up-uri explicative pe secțiunile principale, ca să-i ghideze pe studenți prin aplicație.”
60. „Când ceva nu funcționează, spune-le direct: «Oops, s-a stricat».”
61. „Fă o critică de design și hai să rezolvăm ce găsește.”
62. „Utilizatorul să poată descărca raportul: ce tip de cheltuitor e și ce ar putea ajusta.”
63. „Nu știu ce înseamnă iconițele astea (flacăra, inima, fulgerul): nu se pot apăsa și nu au nicio explicație.”
64. „Ia feedback-ul lui Cristian și fă un plan de acțiune. Protejează-mi bugetul cât se poate și dă-mi opțiuni.”
65. „Are sens un disclaimer pentru cei care intră pe site, că e work in progress? Nu vreau să promit lucruri pe care nu le avem încă.”
66. „Pe telefon, scoate insignele: flacăra, inima, fulgerul și tabul Badges.”
67. „Aplicația să fie fluidă, logică și, cel mai important, funcțională. Apoi lucrăm la monetizare.”
68. „Iată review-ul lui Cristian: securitate, cifre greșite, date care se pierd, UX. Rezolvă-le.”
69. „Testează și retestează tot drumul: încarc extrasul, primesc pe loc raportul despre cum cheltui și ce tip de comportament am, îl pot exporta, iar cine vrea pe termen lung poate trece la Premium.”
70. „Hai să punem deja în aplicație o versiune Premium.”

## 8. Pisica tuxedo și raportul pe care îl atingi

71. „Verifică logo-ul: fă-l mai stilat, mai 3D și animat, legat de stările emoționale.”
72. „Fă-l pe Banutz o pisică tuxedo cu cap realist și un nas mare, exagerat.”
73. „Banutz e o pisică băgăcioasă: «Ce faaaci?» Intrigată, mereu gata să muște și să zgârie, dar primește și recompense. Să poată fi mângâiată.”
74. „Integrează-le în site și fă o retușare completă, după skill-ul de design Apple.”
75. „Pentru trist: pisica udă, în ploaie.”
76. „Du designul la maximum și lucrează la interacțiunile cu raportul. Să fie atrăgător, dar nu aglomerat, și motivant, și pe desktop, și pe telefon.”

## 9. Ghiduri și asistenți AI

77. „Du-l la maximum pentru asistenții AI, dar și pentru oameni. Avem nevoie și de o secțiune de blog, care să ajute la AEO, GEO și SEO.”
78. „Nasul pisicii e puțin prea mare.”
