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
      'MacroLog / Eat — my indie food-tracking project. A little help understanding a meal, with photo and text input for nutritional estimates.',
      'CocoaConferences — an open-source list of conferences for Apple-platform developers. Because good things happen when we meet.',
      'SwiftUI + MVP + Coordinators — experiments and articles about app architecture, shared out in the open.'
    ],
    links: [
      { label: 'Explore Eat', url: 'https://joineat.app' },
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
      'Staff iOS Engineer at OpenSea, from November 2025. Previously: Jupiter (2024–2025), Ultimate (2022–2023), Beams (2020–2022), and Wallapop (2014–2019), where I led the iOS team.',
      'Alongside product engineering: indie app development, open-source projects, speaking, and co-organizing NSSpain since 2013.',
      'For the full, up-to-date CV and earlier roles, visit my LinkedIn profile.'
    ],
    links: [{ label: 'View full CV on LinkedIn', url: 'https://www.linkedin.com/in/lascorbe/' }]
  }
};

export const extras = {
  kitchen: { title: 'A necessary side quest', paragraphs: ['Coffee first. Then we can talk about software.', 'There’s more to explore outside. The front door is at the bottom of this room.'] },
  plant: { title: 'A very well-behaved plant', paragraphs: ['No bugs. No dependencies. Just a little sunlight.', 'Some things don’t need an app.'] },
  npc: { title: 'A note from Luis', paragraphs: ['Welcome! Upstairs is where I make things. Down here is where I take a breather.', 'Head outside for a little fresh air. Look for the town noticeboard — there’s always something happening in the community.'] },
  cat: { title: 'The local code reviewer', paragraphs: ['“Mrrp.”', 'A thoughtful review. No changes requested.'] },
  pond: { title: 'Nothing urgent, for once', paragraphs: ['The water is still. The inbox can wait.', 'Thanks for taking a little walk around my world.'] }
};
