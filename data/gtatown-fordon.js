/* Fordonsadresser hos GTA Town (bara namnen i deras adresser, ur deras öppna sitemap
   https://gtatown.com/sitemaps/garage.xml, läst 2026-12-02). Används för att visa GTA Towns egen bilkort-widget
   (iframe https://gtatown.com/embed/w/vehicle/<namn>) när Linus trycker. Inga data eller bilder från GTA Town ligger här. */
window.GTATOWN_FORDON = {
  last: "2026-12-02",
  namn: ("1010-cheetah 1776-phantom acid-youga ahol-blista airgator-airboat-09 albany-buccaneer-65 albany-cavalcade-xl albany-devanity-59 albany- " +
    "emperor-85 albany-hermes-50 albany-manana-77 albany-primo albany-v-str allegiance-dorado alpha-bison ambergris-torlan anarchist-dominator " +
    "andrew-nodes-thrax annis-elegy-90 annis-hellion-95 apocalypse-stallion applesauce-bobcat ascot-paragon atlantic-volatus audacity-sanchez " +
    "audacity-sandking axanthic-transgressor azalea-street-blazer b3000-excavator bareback-cypher battler-picador beach-candy-bobcat beast-chino " +
    "beer-buggy-bandito beer-monster-marshall beer-nuts-yosemite benefactor-dubsta benefactor-schafter-s benefactor-schafter-v12 benefactor- " +
    "schutzen benefactor-spritz benefactor-xls berserker-sanchez bf-bandito-77 bf-greta bf-injection-73 big-cat-furia big-game-airboat big-shot- " +
    "baller-std black-dragon-mallard black-dragon-maverick black-widow-emerus blazin-phoenix blazing-mallard blood-fever-sovereign blood-moon- " +
    "bandito bloodbath-phoenix bloodless-jugular blue-drake-penumbra blue-silk-walton bogskimmer-sea-sparrow bombora-s23-ccs booty-bang-cavalcade " +
    "booty-bang-nimbus booty-fcr-1000 born-free-deviant bottcher-015a bottcher-020 bottcher-buzzard bottcher-duster bourbon-windsor bravado-aphid " +
    "bravado-banshee bravado-bison bravado-bison-1800 bravado-bison-3800 bravado-bison-900-95 bravado-bogan bravado-buffalo-07 bravado-buffalo-19 " +
    "bravado-dorado bravado-gauntlet-custom-69 bravado-gauntlet-hellfire bravado-gresley-xt bravado-sojourn bravado-swamp-blaster bravado- " +
    "youga-74 bravado-youga-xl-79 brets-rebel brimstone-golfer broken-oak-bobcat brute-boxville brute-police-riot brute-rental-bus brute-ripley " +
    "brute-taco-van bubblegum-growler buckingham-jubilee buckingham-maverick buckingham-shamal buckingham-supervolito buckingham-swift " +
    "buckingham-volatus buckingham-windsor-drop bugstars-burrito bullion-gauntlet burning-cypher burnished-alvino busted-cheater-rebel " +
    "buttermilk-comet-retro calder-dibnah calder-marquis calder-shasa calder-torlan calder-yakuruna caliente-picador camo-caddy candyman-scorcher " +
    "canis-crawler-82 canis-kamacho canis-mesa cartright-biff cartright-hauler celebration-caddy cellerica-caddy cellerica-shamal cereza-manana " +
    "chameleon-elegy charred-toros cherry-bomb-chino cherry-popper-boxville cheshire-rebel chrome-street-blazer circles-of-hell-youga citrus- " +
    "ganado clarion class-act-comet classique-stallion-68 coil-raiden copperheads-gauntlet cotton-candy-devanity cousin-carlos-akane crest-kayak " +
    "crushed-velvet-double-t cuban-hermes cultist-nightblade cultivator-sandking dantes-vitello darkling-dominator decker-crake declasse-akane " +
    "declasse-ambulance declasse-bobcat-500-55 declasse-bobcat-xl-84 declasse-burrito-98 declasse-d7700 declasse-granger declasse-granger-3600lx " +
    "declasse-impaler-20 declasse-impaler-80 declasse-impaler-sz-95 declasse-mamba-gt-64 declasse-parkland-71 declasse-picador-72 declasse- " +
    "rancher-86 declasse-tulip-72 declasse-tulip-m-100-78 declasse-vamos-74 declasse-vigero-zx-convertible declasse-walton-81 declasse- " +
    "yosemite-1500 declasse-yosemite-67 del-perro-erode del-perro-scorcher devils-rope-gauntlet diamond-jubilee dingus-como dingus-nepa dinka- " +
    "blista-85 dinka-chavos-xs dinka-double-t dinka-enduro-72 dinka-sugoi dinka-verus dirt-rocket-zombie-bobber diy-chavos dogfight-fcr dolce- " +
    "vita-rsx donk-boomazoom donk-caddy donk-verus dot-matrix-dibnah dr-sheehans-airboat dragon-gate-furia dragonfly-volatus drifter-elegy " +
    "driveshaft-banshee driveshaft-devanity driveshaft-gauntlet driveshaft-hustler driveshaft-journey driveshaft-marshall driveshaft-sovereign " +
    "driveshaft-youga dundreary-arcturus-93 dundreary-chino-65 dundreary-landstalker-xl dwnplys-schutzen elven-queen-youga emancipator-stallion " +
    "emerald-zombie-bobber emilios-lectro emperor-sultan emperor-vectre endurance-mamba-gt endurex-aerobike enforcer-coquette erotic-journey " +
    "fathom-fr36 fatstaks-dubsta final-chapter-avarus finns-reclaimer firebug-dominator flamingo-bobcat flipside-enduro flower-child-woodland " +
    "flower-powered-rancher freddies-dubsta fruit-outlet-walton gallivanter-baller gallivanter-baller-st-d gator-shack-bison gentrifier-comet " +
    "getaway-grouse ghost-cruiser ghosts-exposed-parkland gilded-dubsta gilf-windsor glamor-caddy glitterbomb-apoc gold-rope-infernus gold-rush- " +
    "tempesta gold-scarab-windsor gradys-slamvan granforma-zorrusso gravekeeper-walton grotti-carbonizzare grotti-cheetah-95 grotti-itali-rsx " +
    "gunrunner-kamacho hauners-apc hauners-brigade hauners-cargobob hauners-p-996-lazer hauners-rhino-tank hauners-ridgway hellraiser-avarus " +
    "highwayman-sanchez holdout-sungrazer honeycomb-emerus hornet-growler hulls-pontoon hulls-sea-enchantress hulls-seacab hung-carbon-rs hvy- " +
    "bulldozer hvy-wastelander immortal-bmx imponte-phoenix-77 imponte-ruiner-82 independence-boomazoom inflatable-flamingo interdimensional- " +
    "youga interstate-ambulance interstate-benson-97 interstate-stockade-99 invetero-coquette invetero-coquette-64 invetero-coquette-d10 jack- " +
    "sheepe-fieldmaster-99 jackals-caracara jackals-sanchez jobuilt-mb2-10 jobuilt-phantom-custom-81 jobuilt-rubble karin-allander karin- " +
    "asterope-gz karin-contender karin-feroci-98 karin-futo-85 karin-intruder karin-rebel-84 karin-vivanite kds-sfb-1000 kinetic-dominator king- " +
    "of-swing-youga kowaachobee-airboat kyles-mallard lacewing-maverick lagoon-schafter lapwing-mallard lapwing-mammatus lapwing-nimbus lapwing- " +
    "streamer-216-c lcc-avarus lifta lipgloss-vitello love-buggy-outlaw love-fist-shamal love-fist-youga lowrider-boomazoom lowrider-caddy lure- " +
    "predator-l20s lure-predator-l35p lustrous-toros magma-cliffhanger maibatsu-boomazoom maibatsu-caddy maibatsu-caddy-82 maibatsu-iota " +
    "maibatsu-manchez maibatsu-mule maibatsu-penumbra maibatsu-penumbra-ff-97 maibatsu-sanchez malibu-zombie-bobber mammoth-dodo mammoth- " +
    "patriot-92 marthas-vamos memorial-sanchez mer-can-blast mer-can-outlaw meteor-duster midnight-sun-avarus midsummer-erode millionaire-bmx " +
    "mojito-tempesta monarch-avarus monster-futo mosaic-dibnah moses-sultan mountain-yosemite mtl-cr5013 mtl-packer mtl-pumper muckspreader- " +
    "bandito mud-crasher-rancher murica-dominator myways-manchez nagasaki-carbon-rs nagasaki-nimbe nagasaki-sea-sparrow nagasaki-sfb-1000 " +
    "nagasaki-street-blazer nagasaki-tao nancys-crawler narcos-cavalcade naughty-boy-airboat nightlight-schafter nugget-boomazoom obey-8f-drafter " +
    "obey-animus obey-tailgater-s obsidian-sovereign ocelot-jugular old-glory-caracara osprey-journey-78 oubliette-coquette oxygen-zombie-bobber " +
    "pacific-manchez party-girl-penumbra partytime-caddy peacock-sovereign pegassi-infernus-96 pegassi-tempesta pegassi-toros pegassi-vitello " +
    "peppermint-stanier pfister-astron pfister-comet-88 pfister-comet-s2 pfister-growler pfister-neon pharaoh-sanchez piccia-furia pink- " +
    "champagne-caddy pink-gin-tulip pink-licorice-astron pink-sunset-baller pixel-elegy pop-art-cypher preachers-moocher preziosa-cheetah " +
    "princess-jubilee principe-alvino-v1 principe-esskey principe-lectro progen-emerus punk-putter-caddy purple-drank-emerus pussycat-mammatus " +
    "queen-bee-paragon rainbow-ripple-l20s rampant-stallion rauls-coquette-classic rauls-tempesta red-apple-orchard-rancher red-hot-hustler red- " +
    "queen-dubsta revenant-gauntlet revival-kit-car revolutionary-azure reynolds-kit-car rocket-slamvan royal-ruby-emerus royal-sanchez rudolph- " +
    "tao rugger-cretacean rugger-fortune rugger-hemming rugger-rhode sals-chino sandblasted-cliffhanger schyster-deviant-72 schyster-pmp-700 " +
    "schyster-woodland-85 seafoam-picador searing-zombie-bobber seashark-azure seashark-hydroblast seashark-sedna seashell-boomazoom seaspray- " +
    "emerus shes-all-that-blista shift-e-fan-e shining-sea-squalo shitzu-squalo shrimp-and-save-shifter silver-bullet-mallard sirius-sungrazer-61 " +
    "sirius-transgressor-67 sludge-wraith-injection smokescreen-carbon-rs smuggler-caracara soaring-phoenix spec-ops-boomazoom speeder-700-gt " +
    "speedy-boomazoom spiderweb-coquette splattered-vitello springtime-sungrazer stanley-furrow-tc-2350 status-rsx stolen-valor-300-h street-art- " +
    "squalo sunrise-emperor sunset-sanchez survivor-riata swampy-sals-caddy sweet-land-caddy taci-ragno tactical-caddy tap-tap-walton taxi " +
    "teniente-manana th42-telehandler thicc-esskey third-eye-youga thirsty-grouse tormentor-street-blazer trash-rebel trippin-picador tropic- " +
    "dawn-youga tropical-manchez truffade-thrax truth-justice-caracara truther-burrito tsunami-zorrusso tuff-bmx turbo-ruiner twinstripe-vigero " +
    "typhoon-squalo ubermacht-apoc ubermacht-cypher ubermacht-fcr-1000 ubermacht-rebla-gts ubermacht-sentinel-85 valiant-tempesta vanessas- " +
    "growler vapid-aleutian vapid-caracara-4x4 vapid-dominator vapid-dominator-65 vapid-dominator-asp vapid-dominator-buggy-67 vapid-dominator-gt " +
    "vapid-ganado-70 vapid-guardian-tx2 vapid-hustler-32 vapid-lowline vapid-marshall vapid-montagne vapid-montagne-pickup vapid-montagne-xl " +
    "vapid-reclaimer vapid-reclaimer-70 vapid-riata vapid-riata-70 vapid-rumpo vapid-sandking-xl vapid-sandking-xt vapid-shifter vapid-shuttle " +
    "vapid-slamvan-56 vapid-speedo vapid-stanier-55 vapid-stanier-98 vapid-stanier-g2 venomous-marshall venturas-blvd-elegy verdant-buccaneer " +
    "vice-vinyl-coquette walter-cruiser westbound-azure western-cliffhanger-72 western-nightblade western-sovereign-107 western-zombie-bobber " +
    "whiffler-airport-bus whiffler-bus whiffler-dashound will-o-the-wisp-airboat willard-grouse-92 willard-lasso-90 willard-moocher-83 willard- " +
    "transient willard-trotter-95 wymans-dominator-buggy-67 yagos-elegy yesteryear-boomazoom").split(" ")
};
