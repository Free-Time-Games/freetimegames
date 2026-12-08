# LaunchScreen

What fills the GamePlayer when a game runs on another website: the game's art blurred into the background, a crisp screenshot, a short pitch and one gold Button that opens it in a new tab.

**Markup:** `div.player > div.launch[style="--c:<genre>"] > div.bg[style="background-image:url(…)"] + div.inner > div.shot > img + h2 + p + a.btn + p.note`.

- Background is the same image at `blur(18px) brightness(.4)`, bled 30px past the edges. No image? `div.bg.fb` paints a radial glow of the genre colour instead.
- Screenshot max 460px, `radius-md`, deep drop shadow. Title in `launch-title`; pitch in `text-soft`, max 560px.
- The Button says where it goes: "Play on psroyale.com", with `target="_blank" rel="noopener"`.
- Always end with the `.note` in `muted` 14px: say it opens in a new tab, that the site has its own accounts and privacy policy, and whether it has purchases. Teachers need that before they send a class there.
