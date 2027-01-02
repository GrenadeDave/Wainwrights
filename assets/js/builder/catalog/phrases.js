/* Lines the writing help fills in. {name} {area} {work} {get} {service} come
   from the business; a line is left out when one it needs is missing. */
export const TONES = [['plain', 'Plain'], ['warm', 'Warm'], ['bold', 'Bold']];
export const PHRASES = {
  h1: {
    plain: ['{work} in {area}', '{work}, done properly', 'Get {get}', '{name}: {work.low}', '{work} you can count on', 'Need {service.low}? Start here'],
    warm: ['Let us help you get {get}', 'Good people, good work, close to home', 'Hello, we are {name}', 'Looking after {area}', 'You have enough to do. Let us help', 'Come as you are. We will do the rest'],
    bold: ['{work}. Sorted', 'Done right. Done on time', 'Stop putting it off', 'Your turn to get {get}', '{area}, meet {name}', 'Less waiting. More done'],
  },
  h2: {
    plain: ['What we do', 'How it works', 'Why people choose {name}', 'Where we work', 'Prices', 'Questions people ask'],
    warm: ['Here is how we can help', 'A little about us', 'What you can expect', 'From people we have helped', 'Let us talk it through', 'We would love to hear from you'],
    bold: ['See what we can do', 'The way we work', 'No fuss. No surprises', 'Ready when you are', 'Here is the deal', 'Ask us anything'],
  },
  p: {
    plain: ['{name} offers {work.low} in {area}. Call or send a message and we will tell you what we can do and what it costs.', 'Tell us what you need. We will look at it, give you a price, and agree a date before we start.', 'We work in {area} and nearby. If you are not sure we cover you, just ask.', 'Everything from {service.low} to the jobs nobody else wants. If we cannot do it, we will say so.'],
    warm: ['We started {name} because we like helping people get {get}. Tell us what you have in mind, and we will take it from there.', 'You will talk to a real person, get a straight answer, and never be made to feel silly for asking.', 'Big or small, every job starts with a conversation. Tell us what is on your mind.', 'We live here too. That is why we treat every home in {area} like a neighbour’s.'],
    bold: ['You want {get}. We do exactly that. Call us and it is off your list.', 'One call. One price. One less thing to think about.', 'We say what we will do, then we do it. That is the whole idea behind {name}.', 'Stop scrolling. Tell us what you need and we will get moving.'],
  },
  button: {
    plain: ['Get a quote', 'Call us', 'Book a time', 'See our work', 'Ask a question', 'See prices'],
    warm: ['Say hello', 'Let us talk', 'Tell us what you need', 'Come and see us', 'Ask us anything', 'Find a time together'],
    bold: ['Get started', 'Book it now', 'Let us do this', 'Claim your spot', 'Show me', 'I am ready'],
  },
};
