// Keep these narrow for phones. XML and Markdown comments can't contain two consecutive hyphens.
const greeter = String.raw`       o
    .__|__.  \ /  okshubh.in/robots.txt
   [| ^ ^ |] (_)
    |__v__|  /    Oh, hey. Another bot!
   /|     |_/     I thought I had the
  ()| < > |       night shift.
    '==.=='
    _/   \_`;

export const robotsArt = greeter
	.split('\n')
	.map((line) => `# ${line}`)
	.join('\n');

export const sitemapArt = String.raw`<!--
       o
    .__|__.      okshubh.in/sitemap.xml
   [| o o |]
    |_____|      I drew you a map.
    ._   _.      My favorite stop
  ()| '-' |()    is /writings.
    | x : |
    |_.-._|
    _/   \_
-->`;

export const feedArt = String.raw`<!--
    (( o ))
    .__|__.      okshubh.in/feed.xml
   [| ^ ^ |]
    |__v__|      Shubh hits publish.
   /|     |\     I take it from here.
  ()| RSS |()
    '==.=='
    _/   \_
-->`;

export const indexArt = String.raw`<!--
       o
    .__|__.      okshubh.in/llms.txt
   [| o o |]
    |_____|      Just the index.
   /| [=] |\     The whole shelf is
  ()| [=] |()    in /llms-full.txt.
    '==.=='
    _/   \_
-->`;

export const libraryArt = String.raw`<!--
       o
    .__|__.      okshubh.in/llms-full.txt
   [| v v |]
    |_____|      I saved your place.
   .___ ___.
  ()   V   ()
   |___|___|
    _/   \_
-->`;
