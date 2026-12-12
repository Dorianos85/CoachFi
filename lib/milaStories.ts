export type StoryId = "concert" | "trip" | "party";

type Choice = {
  label: string;
  cost: number;
  fun: number;
  feedback: string;
};

export type Story = {
  id: StoryId;
  title: string;
  intro: string;
  budget: number;
  minFun: number;
  lesson: string;
  action: string;
  rounds: {
    title: string;
    prompt: string;
    choices: Choice[];
  }[];
};

export const stories: Record<"pl" | "en", Story[]> = {
  pl: [
    {
      id: "concert",
      title: "Koncert pod gwiazdami",
      intro: "Znam każdy refren. Zwrotki będę improwizować. Ty pilnujesz kasy, dobra?",
      budget: 140,
      minFun: 9,
      lesson: "Bilet pod scenę i opaska zostawiają 10 zł. Z biletem na trawę zostaje 60 zł, w sam raz na deszczową niespodziankę.",
      action: "Przed kolejnym wyjściem odłóż kwotę na powrót. Ile zostaje na samą imprezę?",
      rounds: [
        {
          title: "Ostatnie bilety",
          prompt: "Pod sceną złapiemy kontakt wzrokowy z basistą. Na trawie mamy miejsce na cały układ taneczny. Gdzie stajemy?",
          choices: [
            { label: "Pod samą sceną", cost: 90, fun: 5, feedback: "Mrugnął! Do nas albo przez dym. Liczę to." },
            { label: "Na trawie", cost: 40, fun: 2, feedback: "Próba obrotu udana. Ucierpiała tylko jedna stokrotka." },
          ],
        },
        {
          title: "Morze świateł",
          prompt: "Opaski LED pulsują w rytm muzyki. Mam też latarkę w telefonie i bardzo ambitny kciuk.",
          choices: [
            { label: "Świecę telefonem", cost: 0, fun: 1, feedback: "Kciuk gubi rytm, ale bateria trzyma się dzielnie." },
            { label: "Biorę opaskę LED", cost: 40, fun: 4, feedback: "Cały tłum miga na fioletowo. Jesteśmy pikselem wielkiego serca!" },
          ],
        },
        {
          title: "Bis z chmury",
          prompt: "Ulewa! Pod namiotem słychać koncert. A przy scenie rusza korowód ludzi w żółtych pelerynach z kaczym dziobem.",
          choices: [
            { label: "Kupuję kaczą pelerynę", cost: 50, fun: 5, feedback: "Wokalista właśnie zakwakał do mikrofonu. To nasz moment." },
            { label: "Tańczę pod namiotem", cost: 0, fun: 2, feedback: "Deszcz bębni o dach. Mamy dodatkowego perkusistę!" },
          ],
        },
      ],
    },
    {
      id: "trip",
      title: "Pociąg nad morze",
      intro: "Powrót już opłacony. Spakowałam ręcznik, kanapkę i absolutnie żadnych umiejętności plażowych.",
      budget: 120,
      minFun: 8,
      lesson: "Między piknikiem a barem jest 40 zł różnicy. To więcej niż koszt wypożyczenia latawca na całą godzinę.",
      action: "Przy następnym wyjeździe porównaj dwie ceny obiadu. Co jeszcze da się zrobić za różnicę?",
      rounds: [
        {
          title: "Odjazd za chwilę",
          prompt: "Ekspres daje nam dodatkową godzinę na plaży. Osobowy daje mi dodatkową godzinę snu.",
          choices: [
            { label: "Jadę osobowym", cost: 40, fun: 1, feedback: "Zasypiam za pierwszą stacją. Budzę się z mapą fotela na policzku." },
            { label: "Wskakuję do ekspresu", cost: 60, fun: 4, feedback: "Mamy plażę prawie dla siebie. Pierwsze ślady na piasku są nasze!" },
          ],
        },
        {
          title: "Wiatr we włosach",
          prompt: "Wypożyczalnia ma latawiec w kształcie smoka. A ja mam łopatkę i wizję zamku z trzema basenami.",
          choices: [
            { label: "Wypożyczam smoka na godzinę", cost: 30, fun: 4, feedback: "Smok szybuje! Dziecko obok pyta, czym go karmimy." },
            { label: "Buduję zamek z piasku", cost: 0, fun: 2, feedback: "Pierwsza fala napełnia wszystkie baseny. Obsługa w cenie." },
          ],
        },
        {
          title: "Nalot na lunch",
          prompt: "Mewa porwała moją kanapkę. Nawet nie zostawiła recenzji. Teraz oboje potrzebujemy obiadu!",
          choices: [
            { label: "Piknik dla dwojga", cost: 20, fun: 2, feedback: "Świeże bułki i truskawki. Tym razem jem pod parasolem." },
            { label: "Obiad dla dwojga przy molo", cost: 60, fun: 5, feedback: "Chrupiące frytki z widokiem na morze. Mewa ogląda nas przez szybę." },
          ],
        },
      ],
    },
    {
      id: "party",
      title: "Urodziny na dachu",
      intro: "Ola ma dziś urodziny. Ja ją zagadam w windzie, a ty zorganizuj niespodziankę. Mamy osiem pięter!",
      budget: 140,
      minFun: 9,
      lesson: "Tort z cukierni i zdjęcia pochłaniają całe 140 zł. Pożyczone lampki pozwalają zmieścić oba pomysły w budżecie.",
      action: "Przed następną imprezą wybierz jedną rzecz, którą możesz pożyczyć. Sprawdź, ile zostanie w kieszeni.",
      rounds: [
        {
          title: "Co pod świeczki?",
          prompt: "Kumpel czeka w cukierni na sygnał. Na wystawie tort w kształcie kota i babeczki, z których można ułożyć napis OLA.",
          choices: [
            { label: "Tort z wąsami", cost: 70, fun: 4, feedback: "Ma dokładnie ten sam wyraz pyszczka co kot Oli, gdy ktoś siada na jego fotelu." },
            { label: "Babeczki z literami", cost: 30, fun: 2, feedback: "Przekładam dwie babeczki. Przez chwilę świętowaliśmy urodziny ALO." },
          ],
        },
        {
          title: "Dach po zmroku",
          prompt: "Sąsiadka pożyczy nam lampki. Możemy też wynająć kulę disco od DJ-a z parteru.",
          choices: [
            { label: "Włączam kulę disco", cost: 50, fun: 4, feedback: "Dach wygląda jak parkiet. Nawet gołębie ruszają głowami do rytmu." },
            { label: "Pożyczam lampki", cost: 0, fun: 1, feedback: "Świecą wszystkie! W grudniu wracają na choinkę sąsiadki." },
          ],
        },
        {
          title: "Gość w muszce",
          prompt: "Drzwi windy się otwierają. Ola wchodzi z jamnikiem w muszce. Robi obrót! Jamnik też. Jak to uwiecznimy?",
          choices: [
            { label: "Kręcę film telefonem", cost: 0, fun: 2, feedback: "W zwolnionym tempie uszy jamnika łamią prawa fizyki." },
            { label: "Wkład na 10 zdjęć błyskawicznych", cost: 70, fun: 6, feedback: "Dziesięć zdjęć, dziesięć różnych min. A jamnik na każdym patrzy prosto w obiektyw." },
          ],
        },
      ],
    },
  ],
  en: [
    {
      id: "concert",
      title: "Under the Stars",
      intro: "I know every chorus. I'll make up the verses. Can you keep an eye on our cash?",
      budget: 70,
      minFun: 9,
      lesson: "A front-row ticket and a wristband leave $5. Pick the lawn and there's $30 left, enough for a rainy surprise.",
      action: "Before your next night out, set aside the fare home. How much is left for the show?",
      rounds: [
        {
          title: "Last few tickets",
          prompt: "Up front, we might make eye contact with the bassist. On the lawn, we have room for a full dance routine. Where to?",
          choices: [
            { label: "Right by the stage", cost: 45, fun: 5, feedback: "He winked! Could be the fog machine. I'm counting it." },
            { label: "Out on the lawn", cost: 20, fun: 2, feedback: "First spin complete. Only one daisy got squashed." },
          ],
        },
        {
          title: "A sea of lights",
          prompt: "The LED wristbands pulse to the beat. I've also got a phone flashlight and a very ambitious thumb.",
          choices: [
            { label: "Use my phone light", cost: 0, fun: 1, feedback: "My thumb lost the beat. My battery is hanging in there." },
            { label: "Get the LED wristband", cost: 20, fun: 4, feedback: "The crowd flashes purple. We're one pixel in a giant heart!" },
          ],
        },
        {
          title: "Cloudburst encore",
          prompt: "It's pouring! We can hear the band from the tent. By the stage there's a conga line in yellow ponchos with duck bills.",
          choices: [
            { label: "Buy a duck poncho", cost: 25, fun: 5, feedback: "The lead singer just quacked into the mic. This is our moment." },
            { label: "Dance in the tent", cost: 0, fun: 2, feedback: "Rain on the roof. We got an extra drummer!" },
          ],
        },
      ],
    },
    {
      id: "trip",
      title: "Train to the Coast",
      intro: "The ride home is paid for. I packed a towel, a sandwich and absolutely zero beach skills.",
      budget: 60,
      minFun: 8,
      lesson: "The picnic and the pier lunch are $20 apart. That's more than an hour of kite rental costs.",
      action: "On your next trip, compare two lunch prices. What else could you do with the difference?",
      rounds: [
        {
          title: "All aboard",
          prompt: "The express gives us an extra hour on the beach. The local gives me an extra hour of sleep.",
          choices: [
            { label: "Take the local", cost: 20, fun: 1, feedback: "Out by the first stop. I wake up with the seat pattern on my cheek." },
            { label: "Hop on the express", cost: 30, fun: 4, feedback: "We've got the beach almost to ourselves. First footprints in the sand!" },
          ],
        },
        {
          title: "A perfect breeze",
          prompt: "The rental shack has a dragon kite. I have a shovel and a vision for a castle with three pools.",
          choices: [
            { label: "Rent the dragon for an hour", cost: 15, fun: 4, feedback: "It's flying! A kid next to us wants to know what we feed it." },
            { label: "Build a sandcastle", cost: 0, fun: 2, feedback: "The first wave fills all three pools. Service included." },
          ],
        },
        {
          title: "Lunch raid",
          prompt: "A seagull stole my sandwich. Didn't even leave a review. Now we both need lunch!",
          choices: [
            { label: "Pack a picnic for two", cost: 10, fun: 2, feedback: "Fresh rolls and strawberries. I'm eating under an umbrella this time." },
            { label: "Lunch for two at the pier", cost: 30, fun: 5, feedback: "Crispy fries with an ocean view. The gull gets a window seat outside." },
          ],
        },
      ],
    },
    {
      id: "party",
      title: "Rooftop Birthday",
      intro: "It's Ola's birthday! I'll keep her talking in the elevator while you set up the surprise. You've got eight floors!",
      budget: 70,
      minFun: 9,
      lesson: "The bakery cake and the photos use up all $70. Borrowing the lights makes room for both.",
      action: "For your next party, pick one thing you could borrow. How much would that save you?",
      rounds: [
        {
          title: "Just add candles",
          prompt: "Our friend at the bakery is waiting for a signal. There's a cat cake or cupcakes that spell OLA.",
          choices: [
            { label: "Cake with whiskers", cost: 35, fun: 4, feedback: "It's making the exact face Ola's cat makes when someone sits in his chair." },
            { label: "Letter cupcakes", cost: 15, fun: 2, feedback: "I swapped two cupcakes. For a second there it was ALO's birthday." },
          ],
        },
        {
          title: "Rooftop after dark",
          prompt: "Our neighbor offered us her string lights. We could also rent a disco ball from the DJ downstairs.",
          choices: [
            { label: "Rent the disco ball", cost: 25, fun: 4, feedback: "We have a dance floor. Even the pigeons are bobbing their heads." },
            { label: "Borrow string lights", cost: 0, fun: 1, feedback: "Every bulb works! Back on our neighbor's tree in December." },
          ],
        },
        {
          title: "A guest in a bow tie",
          prompt: "The doors open. Ola steps out with a dachshund in a bow tie. She spins! So does the dog. How do we capture this?",
          choices: [
            { label: "Film it on my phone", cost: 0, fun: 2, feedback: "In slow motion those floppy ears defy the laws of physics." },
            { label: "Buy film for 10 instant photos", cost: 35, fun: 6, feedback: "Ten photos, ten different faces. And the dog found the lens every single time." },
          ],
        },
      ],
    },
  ],
};
