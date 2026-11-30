/* Inhalte der Georgisch-App. Umschrift wird überall automatisch aus den Buchstaben erzeugt. */
window.KA_DATA = (function () {
  const KIND = { v: 'Vokal', s: 'stimmhaft', a: 'behaucht', e: 'ejektiv', n: 'Sonorant', f: 'stimmlos' };

  /* Alphabet in klassischer Reihenfolge: Buchstabe, Umschrift, Name, Einheit, Lautart, Aussprache, Beispielwort, Bedeutung */
  const LETTERS = [
    ['ა', 'a', 'ანი', 1, 'v', 'wie a in „Vater“, aber kurz', 'არა', 'nein'],
    ['ბ', 'b', 'ბანი', 3, 's', 'wie b in „Ball“, voll stimmhaft', 'ბებია', 'Oma'],
    ['გ', 'g', 'განი', 3, 's', 'wie g in „gut“, voll stimmhaft', 'გოგო', 'Mädchen'],
    ['დ', 'd', 'დონი', 1, 's', 'wie d in „Dach“, voll stimmhaft', 'დედა', 'Mutter'],
    ['ე', 'e', 'ენი', 1, 'v', 'offenes e wie in „Bett“ – nie wie langes „ee“', 'მე', 'ich'],
    ['ვ', 'v', 'ვინი', 3, 's', 'wie w in „Wasser“', 'ვინ', 'wer'],
    ['ზ', 'z', 'ზენი', 5, 's', 'stimmhaftes s wie in „Sonne“ – nicht wie das deutsche z!', 'ზამთარი', 'Winter'],
    ['თ', 't', 'თანი', 4, 'a', 't mit Hauch, wie in „Tag“', 'თბილისი', 'Tiflis'],
    ['ი', 'i', 'ინი', 1, 'v', 'wie i in „Igel“, aber kurz', 'ია', 'Veilchen'],
    ['კ', "k'", 'კანი', 4, 'e', 'ejektives k: ohne Hauch, mit gepresstem Kehlkopf-Knack', 'კარგი', 'gut'],
    ['ლ', 'l', 'ლასი', 3, 'n', 'l; vor a, o, u dunkler, ähnlich wie im englischen „ball“', 'ლუდი', 'Bier'],
    ['მ', 'm', 'მანი', 1, 'n', 'wie m in „Mama“', 'მამა', 'Vater'],
    ['ნ', 'n', 'ნარი', 2, 'n', 'wie n in „Nase“', 'ნახვამდის', 'Auf Wiedersehen'],
    ['ო', 'o', 'ონი', 2, 'v', 'o, kurz – zwischen „Ofen“ und „offen“', 'ორი', 'zwei'],
    ['პ', "p'", 'პარი', 4, 'e', 'ejektives p: ohne Hauch, knackig', 'პური', 'Brot'],
    ['ჟ', 'zh', 'ჟანი', 5, 's', 'wie j in „Journal“ oder g in „Garage“', 'ჟურნალი', 'Zeitschrift'],
    ['რ', 'r', 'რაე', 2, 'n', 'gerolltes Zungenspitzen-r, wie im Italienischen', 'რა', 'was'],
    ['ს', 's', 'სანი', 2, 'f', 'immer stimmloses s wie in „Haus“ – auch am Wortanfang', 'სამი', 'drei'],
    ['ტ', "t'", 'ტარი', 4, 'e', 'ejektives t: ohne Hauch, knackig', 'ტბა', 'See'],
    ['უ', 'u', 'უნი', 3, 'v', 'wie u in „Ufer“, aber kurz', 'უბანი', 'Stadtviertel'],
    ['ფ', 'p', 'ფარი', 4, 'a', 'p mit Hauch, wie in „Post“', 'ფული', 'Geld'],
    ['ქ', 'k', 'ქანი', 4, 'a', 'k mit Hauch, wie in „Kind“', 'ქალაქი', 'Stadt'],
    ['ღ', 'gh', 'ღანი', 7, 's', 'weiches, stimmhaftes Rachen-r – wie das deutsche Zäpfchen-r in „Rabe“', 'ღვინო', 'Wein'],
    ['ყ', "q'", 'ყარი', 7, 'e', "ejektiver Laut ganz hinten am Zäpfchen: tiefer als k', mit Knack", 'ყავა', 'Kaffee'],
    ['შ', 'sh', 'შინი', 5, 'f', 'wie sch in „Schule“', 'შენ', 'du'],
    ['ჩ', 'ch', 'ჩინი', 6, 'a', 'tsch mit Hauch, wie in „Tschüss“', 'ჩაი', 'Tee'],
    ['ც', 'ts', 'ცანი', 6, 'a', 'wie z in „Zeit“, mit Hauch', 'ცა', 'Himmel'],
    ['ძ', 'dz', 'ძილი', 6, 's', 'stimmhaftes ts, wie ds im englischen „kids“', 'ძმა', 'Bruder'],
    ['წ', "ts'", 'წილი', 6, 'e', 'ejektives ts: ohne Hauch, knackig', 'წყალი', 'Wasser'],
    ['ჭ', "ch'", 'ჭარი', 6, 'e', 'ejektives tsch: ohne Hauch, knackig', 'ჭიქა', 'Glas'],
    ['ხ', 'kh', 'ხანი', 5, 'f', 'wie ch in „Bach“', 'ხილი', 'Obst'],
    ['ჯ', 'j', 'ჯანი', 6, 's', 'wie dsch in „Dschungel“', 'ჯიბე', 'Hosentasche'],
    ['ჰ', 'h', 'ჰაე', 5, 'f', 'h wie in „Haus“ – selten, v. a. in Ausrufen und Fremdwörtern', 'ჰაერი', 'Luft']
  ].map(([g, tr, name, u, k, hint, ex, exDe]) => ({ g, tr, name, u, k, hint, ex, exDe }));

  const ORDER = [...'ამდეიორსნლბვუგთტქკფპზშჟხჰჩცძწჭჯღყ'];

  const UNITS = {
    1: ['Erste Buchstaben', 'Georgisch hat 33 Buchstaben, keine Groß- und Kleinschreibung, und man schreibt fast genau so, wie man spricht. Wir starten mit fünf Buchstaben, aus denen sich sofort echte Wörter bauen lassen. Kleine Falle gleich zu Beginn: მამა (mama) heißt Vater, დედა (deda) heißt Mutter.'],
    2: ['o, r, s, n', 'Mit ო hast du vier der fünf Vokale. რ wird gerollt wie im Italienischen, ს ist immer stimmlos – auch am Wortanfang, anders als im Deutschen.'],
    3: ['l, b, v, u, g', 'Danach sind alle fünf Vokale komplett: a, e, i, o, u. Georgische Vokale sind kurz und klar, es gibt keine langen Vokale und keine Umlaute. Am Ende dieser Einheit kannst du მადლობა (madloba, danke) lesen.'],
    4: ['Behaucht oder ejektiv', "Das Herzstück der georgischen Aussprache: Es gibt drei Varianten von p, t und k. Stimmhaft (b, d, g), behaucht wie im Deutschen (ფ p, თ t, ქ k) und ejektiv (პ p', ტ t', კ k'). Ejektive sprichst du ohne Hauch und mit geschlossenem Kehlkopf – sie klingen gepresst und knackig. Tipp: Luft kurz anhalten und dabei „k“ sagen. In der Umschrift steht dafür ein Apostroph. Der Unterschied ist bedeutungsunterscheidend, also ernst nehmen."],
    5: ['Zisch- und Reibelaute', 'ზ ist ein stimmhaftes s (nicht das deutsche z!), შ ist sch, ჟ das weiche j aus „Journal“, ხ das ch aus „Bach“. ჰ kommt selten vor.'],
    6: ['Die ts- und tsch-Laute', "Jetzt werden die Dreierreihen komplett: ძ (dz) – ც (ts) – წ (ts') und ჯ (j) – ჩ (ch) – ჭ (ch'). Wieder gilt: Apostroph = ejektiv. Danach kannst du გამარჯობა (gamarjoba, Hallo) lesen."],
    7: ['Die Rachenlaute', 'Die beiden für Deutschsprachige ungewohntesten Laute zum Schluss. ღ ist ein weiches Rachen-r, ähnlich dem deutschen Zäpfchen-r. ყ ist ein ejektiver Laut ganz hinten am Zäpfchen. Danach kannst du ღვინო (Wein) und წყალი (Wasser) lesen – und das Alphabet ist komplett.']
  };

  /* Lesewörter für das Alphabet-Modul */
  const WORDS = [
    ['მამა', 'Vater'], ['დედა', 'Mutter'], ['და', 'und; Schwester'], ['მე', 'ich'], ['დიდი', 'groß'], ['ია', 'Veilchen'],
    ['რა', 'was'], ['არა', 'nein'], ['ორი', 'zwei'], ['სამი', 'drei'], ['სად', 'wo'], ['ის', 'er / sie / es'], ['ეს', 'dies, das'], ['მისი', 'sein / ihr'], ['სიმინდი', 'Mais'], ['რომ', 'dass'],
    ['ვინ', 'wer'], ['გოგო', 'Mädchen'], ['ლომი', 'Löwe'], ['გული', 'Herz'], ['ლარი', 'Lari (Währung)'], ['ბოლო', 'Ende'], ['ვარდი', 'Rose'], ['ბებია', 'Oma'], ['ბაბუა', 'Opa'], ['დილა', 'Morgen (Tageszeit)'], ['ლუდი', 'Bier'], ['მადლობა', 'danke'], ['მარილი', 'Salz'], ['ბანანი', 'Banane'], ['გვიან', 'spät'], ['ბინა', 'Wohnung'], ['სადილი', 'Mittagessen'], ['რვა', 'acht'], ['მეგობარი', 'Freund'], ['ლობიო', 'Bohnen(eintopf)'], ['მგონი', 'ich glaube'],
    ['კი', 'ja'], ['კარგი', 'gut'], ['კატა', 'Katze'], ['პური', 'Brot'], ['ფული', 'Geld'], ['ქალაქი', 'Stadt'], ['თბილისი', 'Tiflis'], ['საქართველო', 'Georgien'], ['ქართული', 'Georgisch (Sprache)'], ['ქართველი', 'Georgier'], ['ტბა', 'See'], ['მთა', 'Berg'], ['თეთრი', 'weiß'], ['ბატონი', 'Herr'], ['ქალბატონი', 'Frau (Anrede)'], ['ქალი', 'Frau'], ['ფერი', 'Farbe'], ['ტკბილი', 'süß'], ['თვე', 'Monat'], ['კარი', 'Tür'], ['პატარა', 'klein'], ['ტაქსი', 'Taxi'], ['ბილეთი', 'Ticket'], ['მეტრო', 'Metro'], ['ერთი', 'eins'], ['ათი', 'zehn'], ['ექვსი', 'sechs'], ['კვირა', 'Woche; Sonntag'], ['სასტუმრო', 'Hotel'], ['ავტობუსი', 'Bus'],
    ['ლამაზი', 'schön'], ['ბავშვი', 'Kind'], ['შენ', 'du'], ['ხვალ', 'morgen'], ['სახლი', 'Haus'], ['ხილი', 'Obst'], ['ზაფხული', 'Sommer'], ['ზამთარი', 'Winter'], ['ჟურნალი', 'Zeitschrift'], ['ჰაერი', 'Luft'], ['შაქარი', 'Zucker'], ['ნახვამდის', 'Auf Wiedersehen'], ['დიახ', 'ja (höflich)'], ['ოთხი', 'vier'], ['ხუთი', 'fünf'], ['შვიდი', 'sieben'], ['თევზი', 'Fisch'], ['მშვიდობით', 'Leb wohl'], ['გუშინ', 'gestern'], ['ბაზარი', 'Markt'], ['ბოდიში', 'Entschuldigung'], ['ახალი', 'neu'], ['ხინკალი', 'Chinkali'], ['ფხალი', 'Pchali'],
    ['ჩაი', 'Tee'], ['ცა', 'Himmel'], ['ცივი', 'kalt'], ['ცხელი', 'heiß'], ['ჭიქა', 'Glas'], ['ბიჭი', 'Junge'], ['წელი', 'Jahr'], ['ძმა', 'Bruder'], ['გამარჯობა', 'Hallo'], ['ჯიბე', 'Hosentasche'], ['ძალიან', 'sehr'], ['წიგნი', 'Buch'], ['ჩემი', 'mein'], ['ფანჯარა', 'Fenster'], ['ძველი', 'alt'], ['ხაჭაპური', 'Chatschapuri'], ['ქუჩა', 'Straße'], ['კაცი', 'Mann'], ['ცხრა', 'neun'], ['ხორცი', 'Fleisch'], ['ჩანთა', 'Tasche'], ['წითელი', 'rot'], ['ცოტა', 'ein bisschen'], ['ჭაჭა', 'Tschatscha'], ['ჩურჩხელა', 'Tschurtschchela'], ['მწვადი', 'Schaschlik'], ['საცივი', 'Saziwi'], ['ბადრიჯანი', 'Aubergine'],
    ['ღვინო', 'Wein'], ['ყავა', 'Kaffee'], ['წყალი', 'Wasser'], ['ძაღლი', 'Hund'], ['ზღვა', 'Meer'], ['ყველი', 'Käse'], ['ღამე', 'Nacht'], ['დღე', 'Tag'], ['დღეს', 'heute'], ['ყურძენი', 'Weintrauben'], ['ყველა', 'alle'], ['ყინული', 'Eis'], ['ღია', 'offen'], ['ყვავილი', 'Blume'], ['საღამო', 'Abend']
  ];

  /* Module 2–4: Lektionen mit Info-Text und Einträgen [georgisch, deutsch, Hinweis] */
  const MODULES = [
    {
      id: 2, title: 'Begrüßen, Höflichkeit, sich vorstellen', short: 'Begrüßung',
      lessons: [
        {
          t: 'Hallo und Tschüss',
          info: 'გამარჯობა (gamarjoba) ist das Allzweck-Hallo, wörtlich etwa „Sieg!“. Die übliche Antwort ist გაგიმარჯოს (gagimarjos). Die Grüße zur Tageszeit enden auf მშვიდობისა (mshvidobisa), wörtlich „des Friedens“.',
          items: [
            ['გამარჯობა', 'Hallo'],
            ['გაგიმარჯოს', 'Hallo (als Antwort)', 'Antwort auf გამარჯობა'],
            ['დილა მშვიდობისა', 'Guten Morgen'],
            ['საღამო მშვიდობისა', 'Guten Abend'],
            ['ღამე მშვიდობისა', 'Gute Nacht'],
            ['ნახვამდის', 'Auf Wiedersehen'],
            ['კარგად', 'Mach’s gut', 'wörtlich „gut“; locker zum Abschied'],
            ['მშვიდობით', 'Leb wohl', 'eher förmlich']
          ]
        },
        {
          t: 'Ja, nein, danke, bitte',
          info: 'Für „ja“ gibt es drei Stufen: დიახ (höflich), კი (neutral) und ჰო (locker). Eine Bitte heißt თუ შეიძლება (tu sheidzleba), wörtlich „wenn möglich“. Beim Überreichen sagt man ინებეთ (inebet), „bitte schön“.',
          items: [
            ['კი', 'ja', 'neutral'],
            ['დიახ', 'ja (höflich)'],
            ['ჰო', 'ja (umgangssprachlich)'],
            ['არა', 'nein'],
            ['მადლობა', 'danke'],
            ['დიდი მადლობა', 'vielen Dank'],
            ['გმადლობთ', 'danke (förmlich)'],
            ['არაფრის', 'gern geschehen'],
            ['ბოდიში', 'Entschuldigung'],
            ['თუ შეიძლება', 'bitte (als Bitte)', 'wörtlich „wenn möglich“'],
            ['ინებეთ', 'bitte schön (beim Überreichen)']
          ]
        },
        {
          t: 'Wie geht’s?',
          info: 'Georgisch unterscheidet du und Sie. როგორ ხარ? ist die Du-Form, როგორ ბრძანდებით? die sehr höfliche Sie-Form. Gegenüber Älteren und Fremden ist die höfliche Form angebracht.',
          items: [
            ['როგორ ხარ?', 'Wie geht’s dir?'],
            ['როგორ ბრძანდებით?', 'Wie geht es Ihnen?', 'sehr höflich'],
            ['კარგად ვარ', 'Mir geht es gut'],
            ['კარგად, შენ?', 'Gut, und dir?'],
            ['ნორმალურად', 'ganz okay', 'umgangssprachlich'],
            ['ცუდად', 'schlecht'],
            ['მეც', 'ich auch']
          ]
        },
        {
          t: 'Sich vorstellen',
          info: 'მქვია heißt wörtlich „mir wird genannt“. Ausländische Namen bekommen im Georgischen meist ein -ი angehängt: Max wird zu მაქსი (maksi). „Ich bin …“ heißt … ვარ, das Verb steht am Ende.',
          items: [
            ['მე მქვია მაქსი', 'Ich heiße Max'],
            ['რა გქვია?', 'Wie heißt du?'],
            ['რა გქვიათ?', 'Wie heißen Sie?'],
            ['სასიამოვნოა', 'Freut mich'],
            ['საიდან ხარ?', 'Woher kommst du?'],
            ['გერმანიიდან ვარ', 'Ich komme aus Deutschland'],
            ['მე გერმანელი ვარ', 'Ich bin Deutscher'],
            ['ტურისტი ვარ', 'Ich bin Tourist']
          ]
        },
        {
          t: 'Verständigung',
          info: 'ვიცი heißt „ich weiß“ – für Sprachen sagt man wörtlich „Georgisch weiß ich“: ქართული ვიცი. Die Verneinung არ steht direkt vor dem Verb. Mit თუ შეიძლება am Ende wird jede Bitte höflich.',
          items: [
            ['არ მესმის', 'Ich verstehe nicht'],
            ['მესმის', 'Ich verstehe'],
            ['ცოტა ქართული ვიცი', 'Ich kann ein bisschen Georgisch'],
            ['ქართული არ ვიცი', 'Ich kann kein Georgisch'],
            ['ინგლისური იცით?', 'Sprechen Sie Englisch?', 'wörtlich „Wissen Sie Englisch?“'],
            ['გერმანული', 'Deutsch (Sprache)'],
            ['ნელა, თუ შეიძლება', 'Langsam, bitte'],
            ['გაიმეორეთ, თუ შეიძლება', 'Wiederholen Sie bitte']
          ]
        }
      ]
    },
    {
      id: 3, title: 'Zahlen, Einkaufen, Essen & Trinken', short: 'Zahlen & Essen',
      lessons: [
        {
          t: 'Zahlen 1–10',
          info: 'Die Zahlen von 1 bis 10 brauchst du beim Bezahlen ständig. Mehrere kennst du schon aus den Leseübungen.',
          items: [
            ['ერთი', '1 – eins'], ['ორი', '2 – zwei'], ['სამი', '3 – drei'], ['ოთხი', '4 – vier'], ['ხუთი', '5 – fünf'],
            ['ექვსი', '6 – sechs'], ['შვიდი', '7 – sieben'], ['რვა', '8 – acht'], ['ცხრა', '9 – neun'], ['ათი', '10 – zehn']
          ]
        },
        {
          t: 'Zahlen bis 1000',
          info: 'Georgisch zählt im Zwanzigersystem. 11–19 enden auf -მეტი („mehr“): თერთმეტი = 11. Ab 20 rechnet man in Zwanzigern: 30 = ოცდაათი (20 und 10), 40 = ორმოცი (2 × 20), 50 = ორმოცდაათი (2 × 20 und 10), 60 = სამოცი (3 × 20), 80 = ოთხმოცი (4 × 20).',
          items: [
            ['თერთმეტი', '11 – elf'], ['თორმეტი', '12 – zwölf'], ['თხუთმეტი', '15 – fünfzehn'],
            ['ოცი', '20 – zwanzig'], ['ოცდაერთი', '21 – einundzwanzig'], ['ოცდაათი', '30 – dreißig', '20 und 10'],
            ['ორმოცი', '40 – vierzig', '2 × 20'], ['ორმოცდაათი', '50 – fünfzig', '2 × 20 und 10'], ['სამოცი', '60 – sechzig', '3 × 20'],
            ['ოთხმოცი', '80 – achtzig', '4 × 20'], ['ასი', '100 – hundert'], ['ათასი', '1000 – tausend']
          ]
        },
        {
          t: 'Einkaufen',
          info: '1 Lari (ლარი) = 100 Tetri (თეთრი). ღირს heißt „kostet“. Ein angehängtes -ა oder -ია bedeutet „ist“: ძვირი (teuer) → ძვირია (das ist teuer).',
          items: [
            ['რა ღირს?', 'Was kostet das?'],
            ['რამდენი ღირს?', 'Wie viel kostet das?'],
            ['ლარი', 'Lari'],
            ['თეთრი', 'Tetri (1/100 Lari)', 'heißt auch „weiß“'],
            ['ძვირია', 'Das ist teuer'],
            ['იაფია', 'Das ist billig'],
            ['ეს მინდა', 'Ich möchte das'],
            ['არ მინდა', 'Ich möchte nicht'],
            ['მაღაზია', 'Laden, Geschäft'],
            ['ბაზარი', 'Markt'],
            ['ბარათით შეიძლება?', 'Geht es mit Karte?'],
            ['ნაღდი ფული', 'Bargeld']
          ]
        },
        {
          t: 'Essen & Trinken',
          info: 'Die wichtigsten Lebensmittel. Viele kennst du schon passiv aus dem Alphabet-Modul – jetzt lernst du sie aktiv.',
          items: [
            ['წყალი', 'Wasser'], ['ღვინო', 'Wein'], ['ლუდი', 'Bier'], ['ყავა', 'Kaffee'], ['ჩაი', 'Tee'],
            ['პური', 'Brot'], ['ყველი', 'Käse'], ['ხორცი', 'Fleisch'], ['თევზი', 'Fisch'], ['ხილი', 'Obst'], ['ბოსტნეული', 'Gemüse']
          ]
        },
        {
          t: 'Im Restaurant',
          info: 'Nach Zahlen steht im Georgischen immer der Singular: ორი ხაჭაპური (zwei Chatschapuri), nie Plural. გაუმარჯოს! ist der klassische Trinkspruch – beim georgischen Festmahl (Supra) wird viel und lange getoastet.',
          items: [
            ['მენიუ, თუ შეიძლება', 'Die Speisekarte, bitte'],
            ['ერთი ლუდი, თუ შეიძლება', 'Ein Bier, bitte'],
            ['ორი ხაჭაპური', 'zwei Chatschapuri', 'nach Zahlen Singular'],
            ['ძალიან გემრიელია', 'Sehr lecker'],
            ['გაუმარჯოს!', 'Prost! / Zum Wohl!'],
            ['ცხელი', 'heiß'],
            ['ცივი', 'kalt'],
            ['ანგარიში, თუ შეიძლება', 'Die Rechnung, bitte'],
            ['ტუალეტი სად არის?', 'Wo ist die Toilette?']
          ]
        }
      ]
    },
    {
      id: 4, title: 'Grundgrammatik: sein, haben, Fragen', short: 'Grammatik',
      lessons: [
        {
          t: 'Personalpronomen',
          info: 'Georgisch hat kein grammatisches Geschlecht: ის heißt er, sie und es. თქვენ ist sowohl „ihr“ als auch die höfliche Anrede „Sie“. Pronomen werden oft weggelassen, weil das Verb die Person schon zeigt.',
          items: [
            ['მე', 'ich'], ['შენ', 'du'], ['ის', 'er / sie / es'], ['ჩვენ', 'wir'], ['თქვენ', 'ihr / Sie (höflich)'], ['ისინი', 'sie (Plural)']
          ]
        },
        {
          t: 'sein – ვარ, ხარ, არის',
          info: '„Sein“ im Präsens: ვარ, ხარ, არის, ვართ, ხართ, არიან. Das Verb steht meist am Satzende. არის wird oft als -ა ans Wort gehängt: კარგი არის → კარგია (es ist gut).',
          items: [
            ['მე ვარ', 'ich bin'], ['შენ ხარ', 'du bist'], ['ის არის', 'er / sie / es ist'], ['ჩვენ ვართ', 'wir sind'],
            ['თქვენ ხართ', 'ihr seid / Sie sind'], ['ისინი არიან', 'sie sind'],
            ['მე სტუდენტი ვარ', 'Ich bin Student'], ['ეს კარგია', 'Das ist gut'], ['სად ხარ?', 'Wo bist du?'], ['ჩვენ გერმანელები ვართ', 'Wir sind Deutsche']
          ]
        },
        {
          t: 'haben – მაქვს, მყავს',
          info: '„Haben“ funktioniert umgekehrt: Der Besitzer steckt als Vorsilbe im Verb – მაქვს (ich habe), გაქვს (du hast), აქვს (er/sie hat). Für Menschen und Tiere nimmt man ein anderes Verb: მყავს. ძმა მყავს = ich habe einen Bruder.',
          items: [
            ['მაქვს', 'ich habe'], ['გაქვს', 'du hast'], ['აქვს', 'er / sie hat'], ['გვაქვს', 'wir haben'], ['გაქვთ', 'ihr habt / Sie haben'],
            ['მყავს', 'ich habe (Person oder Tier)'],
            ['ბილეთი მაქვს', 'Ich habe ein Ticket'], ['წყალი გაქვთ?', 'Haben Sie Wasser?'], ['ძმა მყავს', 'Ich habe einen Bruder'], ['დრო არ მაქვს', 'Ich habe keine Zeit']
          ]
        },
        {
          t: 'Fragen und Verneinung',
          info: 'Fragewörter stehen meist vorn oder direkt vor dem Verb. Verneint wird mit არ direkt vor dem Verb (არ ვიცი = ich weiß nicht); Verbote mit ნუ. Ja-Nein-Fragen erkennt man nur an der Satzmelodie.',
          items: [
            ['როდის?', 'wann?'], ['რატომ?', 'warum?'], ['როგორ?', 'wie?'], ['რამდენი?', 'wie viel?'], ['საიდან?', 'woher?'],
            ['აქ', 'hier'], ['იქ', 'dort'],
            ['ეს რა არის?', 'Was ist das?'], ['ის აქ არ არის', 'Er ist nicht hier'], ['არ ვიცი', 'Ich weiß nicht']
          ]
        },
        {
          t: 'Wichtige Verbformen',
          info: 'Viele Alltagsgefühle drückt Georgisch wie „haben“ mit der Person als Vorsilbe aus: მიყვარს (ich liebe), მომწონს (mir gefällt), მშია (ich habe Hunger). Lerne diese Formen als feste Wendungen. -ში heißt „in“ oder „nach“: თბილისი → თბილისში.',
          items: [
            ['მინდა', 'ich möchte / will'], ['მიყვარს', 'ich liebe'], ['მომწონს', 'mir gefällt'], ['შემიძლია', 'ich kann'],
            ['მშია', 'ich habe Hunger'], ['მწყურია', 'ich habe Durst'], ['დავიღალე', 'ich bin müde', 'wörtlich „ich bin müde geworden“'],
            ['ყავა მინდა', 'Ich möchte Kaffee'], ['საქართველო მიყვარს', 'Ich liebe Georgien'], ['თბილისში მივდივარ', 'Ich fahre nach Tiflis'], ['ეს მომწონს', 'Das gefällt mir']
          ]
        }
      ]
    }
  ];

  /* klanglich ähnliche Buchstaben – für sinnvolle Ablenker */
  const SIM = { 'თ': 'ტდ', 'ტ': 'თდ', 'დ': 'თტ', 'ქ': 'კგყ', 'კ': 'ქყგ', 'გ': 'კქღ', 'ფ': 'პბ', 'პ': 'ფბ', 'ბ': 'პფვ', 'ჩ': 'ჭჯშ', 'ჭ': 'ჩჯ', 'ჯ': 'ჩჭჟ', 'ც': 'წძს', 'წ': 'ცძ', 'ძ': 'ზცწ', 'ზ': 'სძჟ', 'ს': 'ზშც', 'შ': 'სჟჩ', 'ჟ': 'შზჯ', 'ხ': 'ღყქჰ', 'ღ': 'ხგრ', 'ყ': 'კქხ', 'ვ': 'ბფ', 'ჰ': 'ხ', 'რ': 'ღლ', 'ლ': 'რ', 'ე': 'ია', 'ი': 'ეუ', 'ო': 'უა', 'უ': 'ოი', 'ა': 'ეო', 'მ': 'ნ', 'ნ': 'მ' };

  return { KIND, LETTERS, ORDER, UNITS, WORDS, MODULES, SIM };
})();
