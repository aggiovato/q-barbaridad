---
version: 1
slug: "inicio-and-sign-in"
primary_target: "src/features/home/components/HomeScreen.tsx"
related_targets:
  - "src/features/auth/components/LoginScreen.tsx"
  - "src/app/shell/TabBar.tsx"
  - "packages/ui/src/components/WaveEdge.tsx"
---

# ERP (apps/erp): «Inicio», the sign-in and moving between sections

Mode: Operate. Audience: the owner and the shop assistant behind the counter, on phone, tablet and
desktop, light and dark, often offline. Jobs: sign in (the one screen without a session and with
no shop data on it); after signing in, read the day at a glance and jump to what needs doing;
move between sections without losing place.

## Direction contract

THESIS: The day as one dark column. «Inicio» splits like the sign-in: a deep teal column holds
the day's figure and the two actions, a slow wavy edge separates it from the light side where
what needs attention waits. Refuses the dashboard of equal KPI tiles.

OWN-WORLD: The ERP's world as it is: grey-green canvas, white panels (radius 20), teal acts,
orange sells, Barlow with bold tabular figures, the awning header. Raised: `WaveEdge`, a layered
wave drawn in `chrome` that drifts slowly (static under reduced motion), shared with the store's
footer; Caja Clara's circles, outline and diagonal stripes, drifting inside the chrome. Dark: the
chrome column stays the deepest surface, the light side becomes the dark canvas.

STORY: Signing in, the owner sees the shop's mark and what the tool does beside the form. Inside,
«Inicio» says how much the day has made and how many sales, offers «Vender» and «Pedidos» with its
count, and lists what waits (open orders, products running out, unsent changes) with the way to
each, then what sells most today and sales by hour.

FIRST VIEWPORT: Shell as is (header with awning; side nav from 1024 px, tab bar below). Content:
chrome column (about a third, ≥ 22rem) with date, «Hoy llevas», the total in display size, sales
and (owner only) margin, «Vender» and «Pedidos · n»; WaveEdge vertical on its right edge. Right:
«Por atender», «Lo que más sale hoy», «Ventas por hora». Phone: the column becomes a top band with
the wave as its lower edge, the lists below. Sign-in: desktop two columns, chrome left with the
logo, the line and the circles, wave, the form on the light side; phone, chrome band on top.

FORM: chosen «La columna del día», dealt 2 of 3 (THE ROLL was «Tres carriles»); seed:7c87fdc69f4d43b5.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
