/* ==========================================================
   SITE SETTINGS — the only file you need to edit to rebrand
   ========================================================== */
window.SITE = {
  name: "FreeTimeGames",
  tagline: "Brain-boosting games made by real teachers. No logins, no downloads — just press play.",
  // Shown on the About page and in the footer
  makers: "Two primary school teachers in Perth, Western Australia",
  contactEmail: "hello@example.com", // ← change to a real inbox before launch
  siteUrl: "https://your-site.netlify.app", // ← change after you get your domain

  // Game types shown on the home page (what kids see). Set with <meta name="arcade:genre" content="Puzzle, Arcade">
  genres: {
    "Action":       { color: "#ff5a5f" },
    "Arcade":       { color: "#ff9f1c" },
    "Puzzle":       { color: "#8b5cf6" },
    "Strategy":     { color: "#2f9bff" },
    "Racing":       { color: "#ff4d8d" },
    "Physics":      { color: "#1fc47a" },
    "Adventure":    { color: "#14c4b8" },
    "Board & Card": { color: "#c56cf0" },
    "Party":        { color: "#ffc933" }
  },

  // Subjects (shown to teachers on the game page and the For teachers page, not on the home page)
  subjects: {
    "Maths":            { color: "#ff5a5f", emoji: "🔢" },
    "English":          { color: "#8b5cf6", emoji: "📚" },
    "Science":          { color: "#1fc47a", emoji: "🔬" },
    "Digital Tech":     { color: "#2f9bff", emoji: "💻" },
    "HASS":             { color: "#ffad1f", emoji: "🌏" },
    "Health & PE":      { color: "#ff4d8d", emoji: "⚽" },
    "The Arts":         { color: "#c56cf0", emoji: "🎨" },
    "Brain Breaks":     { color: "#14c4b8", emoji: "⚡" },
    "Other":            { color: "#6b7096", emoji: "🎮" }
  },

  /* ---------- ADVERTISING ----------
     Leave enabled:false until Google AdSense approves your site.
     Then paste your publisher ID and ad-unit slot IDs here.
     Ads are ALWAYS hidden in Classroom Mode and never appear inside games. */
  ads: {
    enabled: false,
    client: "ca-pub-0000000000000000",
    slots: {
      home: "",   // banner between the hero and the game grid
      play: ""    // banner under the game on the play page
    },
    childDirected: true // keeps ads non-personalised (required for under-13 audiences)
  }
};
