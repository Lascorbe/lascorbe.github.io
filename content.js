// Keep personal facts here; source notes and the readable counterpart live in about.html.
export const entries = {
  about: {
    number: '01', title: 'A little about Luis', label: 'About me', object: 'A well-travelled backpack',
    subtitle: 'Product engineer. People person. Perpetually curious.',
    paragraphs: [
      'Hi, I’m Luis Ascorbe, a software developer based in Barcelona. I’ve been building for Apple platforms since 2011.',
      'I care about thoughtful products, good software, and the people behind both. Away from the keyboard, I like travelling, learning about design, and exploring how people and teams work.',
      'This is my little corner of the internet. Make yourself at home.'
    ],
    links: [{ label: 'Find me on GitHub', url: 'https://github.com/Lascorbe' }]
  },
  apps: {
    number: '02', title: 'Made with curiosity', label: 'Apps & projects', object: 'The workbench',
    subtitle: 'Small ideas, real things.',
    paragraphs: [
      'MacroLog — AI Calorie counter app. Shipped in Jan 2024, 3 months before Cal AI, then talked myself out of pushing it because AI already existed.',
      'CocoaConferences — an open-source list of conferences for Apple-platform developers. Because good things happen when we meet.',
      'SwiftUI + MVP + Coordinators — experiments and articles about app architecture, shared out in the open.'
    ],
    links: [
      { label: 'CocoaConferences', url: 'https://github.com/Lascorbe/CocoaConferences' },
      { label: 'SwiftUI architecture project', url: 'https://github.com/Lascorbe/SwiftUI-MVP-Coordinator' }
    ]
  },
  community: {
    number: '03', title: 'Better together', label: 'NSSpain & talks', object: 'The conference board',
    subtitle: 'From Logroño, with community.',
    paragraphs: [
      'I co-founded NSSpain in 2013. It’s a non-profit, volunteer-driven conference for people building on Apple platforms, in beautiful Logroño, La Rioja.',
      'A conference is more than the talks. It’s meeting your people, sharing what you know, and going home with a new idea (or ten).',
      'I also speak about building software: UI and Snapshot Testing at CMD+U 2016, and “@deprecated Monolith @available Modules” at iOS Conf SG 2020, among others.'
    ],
    links: [
      { label: 'Visit NSSpain', url: 'https://nsspain.com' },
      { label: 'Watch NSSpain talks', url: 'https://vimeo.com/nsspain' },
      { label: 'My iOS Conf SG talk', url: 'https://engineers.sg/presenter/luis-ascorbe/' }
    ]
  },
  contact: {
    number: '04', title: 'Keep in touch', label: 'Social & contact', object: 'The little radio',
    subtitle: 'The internet is better with good company.',
    paragraphs: [
      'Want to talk about apps, Apple platforms, community, or something interesting you’re making? Come say hello.',
      'You’ll find me as @lascorbe. My Twitter / X DMs are open. For professional history and connections, there’s LinkedIn, too.'
    ],
    links: [
      { label: 'Say hello on X', url: 'https://x.com/lascorbe' },
      { label: 'Connect on LinkedIn', url: 'https://www.linkedin.com/in/lascorbe/' },
      { label: 'Follow on GitHub', url: 'https://github.com/Lascorbe' }
    ]
  },
  cv: {
    number: '05', title: 'The story so far', label: 'Experience / CV', object: 'The bookshelf',
    subtitle: 'A few chapters from a life in software.',
    paragraphs: [
      'Staff iOS Engineer at OpenSea, November 2025–December 2026. Previously: Jupiter (2024–2025), Ultimate (2022–2023), Beams (2020–2022), and Wallapop (2014–2019), where I led the iOS team.',
      'I took a one-year sabbatical from September 2019 to September 2020 to enjoy being with my newborn son.',
      'Alongside product engineering: indie app development, open-source projects, speaking, and co-organizing NSSpain since 2013.',
      'For the full, up-to-date CV and earlier roles, visit my LinkedIn profile.'
    ],
    links: [{ label: 'View full CV on LinkedIn', url: 'https://www.linkedin.com/in/lascorbe/' }]
  }
};

export const extras = {
  climbing: { title: 'Just one more attempt', subtitle: 'Chalk on everything. Including the keyboard.', paragraphs: ['I climb. It’s a good excuse to step away from a screen, solve a completely different kind of problem, and discover muscles I apparently own.', 'The classic climbing lie: “Last try, then we go.”'] },
  lifestyle: { title: '30kg lighter. A life fuller.', subtitle: 'Not a before-and-after. A change in how I live.', paragraphs: ['I changed my lifestyle and lost 30kg along the way. Less about a finish line, more about the everyday habits I can keep.', 'Climbing, moving more, looking after myself. Small choices add up. I still reserve the right to sit on that sofa.'] },
  music: { title: 'Always something playing', subtitle: 'Ben Böhmer · Fred again.. · Christian Löffler', paragraphs: ['Melodic, warm, a little wistful. These three are regular company: Ben Böhmer, Fred again.., and Christian Löffler.', 'The vinyl player by the stairs has three original chiptune miniatures inspired by their moods. Walk over and pick a record. No samples or covers — just little homemade bleeps.'] },
  vinyl: { title: 'One more record', subtitle: 'Three original chiptune miniatures. Pick a mood.', paragraphs: ['01 · Afterglow — warm, floating arpeggios; a nod to Ben Böhmer.', '02 · Again, tomorrow — bright, restless, syncopated; a nod to Fred again..', '03 · Moss & morning — sparse woodland pulses; a nod to Christian Löffler.', 'Pick a record below. Enable SOUND on the console to listen. The record keeps playing when you close this window.'] },
  twitter: { title: 'I was only checking one thing', subtitle: 'Narrator: he was not.', paragraphs: ['I spend shameful amounts of time on Twitter. The sofa has accepted this. My screen-time report has not.', 'If you see me there, please tell me to go climbing. Or send a good post. Either works.'], links: [{ label: 'Enable the bad habit · @lascorbe', url: 'https://x.com/lascorbe' }] },
  garden: { title: 'A perfectly normal garden', paragraphs: ['Ticon is a good dog. Walk beside him and press A for pets. He’ll follow you around outside.', 'Zizou the cat has a strict three-pet policy: downstairs, upstairs, then a backflip kick and back to the garden. You have been warned.', 'The cactus has never lost a fight. Luis has never learned from this.', 'Stay a while: a little day passes into night, and the fireflies come out.'] },
  kitchen: { title: 'A necessary side quest', paragraphs: ['Coffee first. Then we can talk about software.', 'There’s more to explore outside. The front door is at the bottom of this room.'] },
  plant: { title: 'A very well-behaved plant', paragraphs: ['No bugs. No dependencies. Just a little sunlight.', 'Some things don’t need an app.'] },
  pond: { title: 'Nothing urgent, for once', paragraphs: ['The water is still. The inbox can wait.', 'Thanks for taking a little walk around my world.'] }
};
