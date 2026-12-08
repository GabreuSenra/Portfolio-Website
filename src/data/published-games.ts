/** Shared by Published Games and the playable portfolio. Add new published games here. */
export interface PublishedGame {
  id: number | string;
  title: string;
  description: string;
  category: string;
  technologies: string[];
  image: string;
  liveUrl: string;
  githubUrl: string;
  gameUrl: string;
  playable: boolean;
  featured: boolean;
  codeAccess?: boolean;
}

export const PUBLISHED_GAMES: PublishedGame[] = [
    {
      id: 1,
      title: "Cozy Littlequarium",
      description: "Cozy Littlequarium is a relaxing aquarium simulator that sits at the bottom of your screen! Take care, breed them, collect and decorate! ",
      category: "jogos",
      technologies: ["Unity", "C#", "Photoshop", "Aseprite"],
      image: "/assets/images/projects/projeto3.png",
      liveUrl: "https://store.steampowered.com/app/3420070/Cozy_Littlequarium/",
      githubUrl: "#",
      gameUrl: "https://store.steampowered.com/app/3420070/Cozy_Littlequarium/",
      playable: true,
      featured: true,
      codeAccess: false
    },
    {
      id: 2,
      title: "While(True)",
      description: "Winner of the best art award at the 2nd DevJam by Crie Seus Jogos. While(true) is an 'infinite runner' developed for the game jam 'DevJam'.",
      category: "jogos",
      technologies: ["C#", "Unity", "Photoshop"],
      image: "/assets/images/projects/whiletrue.png",
      liveUrl: "https://gabreu-senra.itch.io/whiletrue",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/whiletrue",
      playable: true,
      featured: true,
    },
    {
      id: 3,
      title: "Slimes TD",
      description: "Slimes TD is a PvZ-inspired Tower Defense game with multiple game modes! It even features an idle mode that stays at the bottom of your screen! ",
      category: "jogos",
      technologies: ["C#", "Unity", "Photoshop", "Toom Boom Harmony"],
      image: "/assets/images/projects/slimeslammer.png",
      liveUrl: "https://store.steampowered.com/app/4435840/Slimes_TD/?beta=0",
      githubUrl: "#",
      gameUrl: "https://store.steampowered.com/app/4435840/Slimes_TD/?beta=0",
      playable: true,
      featured: true,
    },
    {
      id: 4,
      title: "Super Mario Bros. Wonder Style",
      description: "Fan-made remake of Super Mario Bros (1985), recreated with the vibrant visual style of Super Mario Bros. Wonder (2023)",
      category: "jogos",
      technologies: ["C#", "Unity", "Photoshop"],
      image: "/assets/images/projects/mariowonder.png",
      liveUrl: "https://gabreu-senra.itch.io/super-mario-bros-wonder-style",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/super-mario-bros-wonder-style",
      playable: true,
      featured: true,
    },
    {
      id: 5,
      title: "Celeste Remake",
      description: "Project created for the course 'Game Development' at the Federal University of Juiz de Fora.",
      category: "jogos",
      technologies: ["C#", "Unity", "Aseprite"],
      image: "/assets/images/projects/celeste.png",
      liveUrl: "https://gabreu-senra.itch.io/celeste-educational-recreation",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/celeste-educational-recreation",
      playable: false,
      featured: false,
    },
    {
      id: 6,
      title: "CONNECT",
      description: "A game created to teach pointers! It is my Undergraduate thesis project!",
      category: "jogos",
      technologies: ["C#", "Unity", "Aseprite"],
      image: "/assets/images/projects/connect.png",
      liveUrl: "https://gabreu-senra.itch.io/connect",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/connect",
      playable: true,
      featured: true,
    },
    {
      id: 7,
      title: "Turn On The Light",
      description: "Portrays the cycle of depression, in an abstract way. A game about solving puzzles and unlock colors.",
      category: "jogos",
      technologies: ["C#", "Unity", "Photoshop"],
      image: "/assets/images/projects/turnonthelight.png",
      liveUrl: "https://gabreu-senra.itch.io/turn-on-the-light",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/turn-on-the-light",
      playable: true,
      featured: true,
    },
    {
      id: 8,
      title: "Pazzuru Packing Sushi",
      description: "19th place in Ludum Dare 58! A puzzle game about packing sushi in a box!",
      category: "jogos",
      technologies: ["C#", "Unity", "Aseprite"],
      image: "/assets/images/projects/sushi.png",
      liveUrl: "https://gabreu-senra.itch.io/pazuru-packing-sushi",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/pazuru-packing-sushi",
      playable: true,
      featured: false,
    },
    {
      id: 9,
      title: "Why the chicken DIDNT cross the road?",
      description: "Many dangers, adventures and dumb ways to die. Be ready to die a little bit.",
      category: "jogos",
      technologies: ["C#", "Unity", "Krita"],
      image: "/assets/images/projects/YXSVo1.png",
      liveUrl: "https://gabreu-senra.itch.io/why-the-chicken-didnt-cross-the-road",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/why-the-chicken-didnt-cross-the-road",
      playable: true,
      featured: false,
    },
    {
      id: 10,
      title: "Ashen Survivors",
      description: "Rise from the ashes, chosen one… once more. Ashen Survivors is a top-down action roguelite where you play as a survivor of a world consumed by ash, fighting to reclaim it from the darkness.",
      category: "jogos",
      technologies: ["C#", "Unity", "Aseprite", "Photoshop", "Krita"],
      image: "/assets/images/projects/ashensurvivors.png",
      liveUrl: "https://gabreu-senra.itch.io/ashen-survivors",
      githubUrl: "#",
      gameUrl: "https://gabreu-senra.itch.io/ashen-survivors",
      playable: false,
      featured: false,
    },
  ];
