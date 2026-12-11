## 5.3.0 (2026-12-11)

Minor release that adds an opt-in modern API page layout and makes generated pages readable without JavaScript.

- **Modern layout** (`themeConfig.api.layout: "modern"` or `apiLayout` per spec): a two-column page with a code card (language and example menus), response examples, a "Try it" drawer and a "Copy page" menu.
- **Markdown export**: each API page can be built as a `.md` file for LLMs and agents (on by default with the modern layout).
- **Server-rendered schemas**: parameters and request/response schemas are in the static HTML, with URL anchors for every field (for example `#param-query-limit`).
- **HTTP QUERY method** (RFC 10008) for OpenAPI 3.2 specs.
- Many schema rendering fixes (discriminators, `allOf`/`oneOf`, `const`, circular arrays), API explorer fixes, and updated docs.

#### :warning: Node.js 22.19 or later

All packages now require Node.js 22.19 or later (5.2.0 declared `>=14`). Updated dependencies (`@apidevtools/json-schema-ref-parser` 16, `sass-loader` 17) need it, and Node.js 20 reached end of life in April 2026.

#### :rocket: New Feature

- feat(theme): label constraints by kind in the modern layout ([#1779](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1779))
- feat(theme): show a collapsed node's description and a separate toggle ([#1778](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1778))
- feat(theme): link to parameters and schema fields with URL anchors ([#1766](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1766))
- feat(theme): render parameters and request/response schemas on the server ([#1765](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1765))
- feat(plugin): enable markdown export by default with the modern layout ([#1756](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1756))
- feat(theme): refine the modern API page layout ([#1748](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1748))
- feat: add opt-in markdown export of generated API docs ([#1731](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1731))
- feat(theme): two-column Try it drawer with inline send button ([#1730](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1730))
- feat: support the HTTP QUERY method (RFC 10008) ([#1702](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1702))
- feat(theme): refresh API explorer UX and add opt-in modern layout ([#1709](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1709))

#### :bug: Bug Fix

- fix: QUERY and TRACE sidebar badges, overridable theme variables (`:where()`), lowercase methods for uppercase operation keys ([#1789](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1789))
- fix(theme): show examples that have only an externalValue ([#1787](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1787))
- fix(theme): share the code card selection and match the menu to the code ([#1786](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1786))
- fix(theme): show the schema page example in the modern card style ([#1788](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1788))
- fix(theme): add missing list keys and enable react/jsx-key ([#1784](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1784))
- fix(theme): add missing key to schema example tabs ([#1782](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1782))
- fix(theme): position the modern Examples caret without translate ([#1783](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1783))
- fix(theme): center every details caret and keep the body required badge on one line ([#1781](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1781))
- fix(theme): center the caret of the classic schema toggle ([#1780](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1780))
- fix: keep allOf oneOf choices next to a discriminator ([#1776](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1776))
- fix: show union members with a falsy const ([#1775](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1775))
- fix(theme): keep a oneOf member's discriminator from replacing the oneOf ([#1763](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1763))
- fix(theme): show shared allOf fields with discriminators one time ([#1768](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1768))
- fix(theme): name the item type for arrays of circular references ([#1767](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1767))
- fix(create): regenerate the starter template docs and set Prism themes ([#1760](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1760))
- fix(theme): use the Prism theme background for modern code panels ([#1761](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1761))
- fix(theme): give the response description room below the status tabs ([#1759](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1759))
- fix(theme): keep many status codes from overlapping the response media type ([#1758](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1758))
- fix(theme): keep modern body Examples styles independent of CSS order ([#1755](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1755))
- fix(theme): give page actions and Try it their own row on mobile ([#1732](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1732))
- fix(plugin): keep untyped const/enum and falsy const values in schema examples ([#1722](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1722))
- fix(theme): dedupe auth scheme reused by OR security alternatives ([#1707](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1707))
- fix(explorer): serialize scalar query parameter defaults ([#1655](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1655))
- fix(theme): exclude @faker-js/faker from the client bundle ([#1694](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1694))
- fix(theme): serialize supplied request examples ([#1678](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1678))
- fix: use the sidebar base path rule when building info_path ([#1651](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1651))
- fix(cli): make clean-api-docs delete only the files it generated ([#1624](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1624))
- fix(explorer): keep scalar query and header values on exploded parameters ([#1625](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1625))
- Preserve Markdown code while cleaning descriptions ([#1607](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1607))
- Keep attachment filenames and avoid decoding downloaded bodies ([#1668](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1668))
- Normalize request media types without a new plugin dependency ([#1676](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1676))
- Resolve parameters embedded in path segments ([#1669](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1669))
- Preserve request bodies when selecting form media types ([#1677](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1677))

#### :house: Refactoring

- refactor: reduce lodash footprint (follow-up to #1509) ([#1524](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1524))

#### :memo: Documentation

- docs: update the docs for 5.3.0 and require Node.js 22.19 ([#1789](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1789))
- docs: spell the authPersistence option as the theme reads it ([#1626](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1626))

#### :test_tube: Testing

- test(theme): check the example tabs render and isolate the #1752 key test ([#1785](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1785))
- test(explorer): add buildPostmanRequest unit tests ([#1652](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1652))

#### :robot: Dependencies

- chore(deps): bump cross-spawn from 7.1.0 to 7.1.1 ([#1777](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1777))
- chore(deps): bump sass from 1.101.3 to 1.108.2 ([#1773](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1773))
- chore(deps): bump openapi-to-postmanv2 from 6.4.2 to 6.4.5 ([#1772](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1772))
- chore(deps): bump @reduxjs/toolkit from 2.13.0 to 2.16.0 ([#1771](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1771))
- chore(deps): bump the codeql-action group with 2 updates ([#1769](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1769))
- chore(deps): bump follow-redirects from 1.16.0 to 1.16.3 ([#1757](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1757))
- chore(deps): bump terser from 5.46.0 to 5.51.4 ([#1746](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1746))
- chore(deps): bump ws from 7.5.13 to 7.5.14 ([#1745](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1745))
- chore(deps): bump http-proxy-middleware from 2.0.10 to 2.0.12 ([#1744](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1744))
- chore(deps): bump cross-spawn from 7.0.6 to 7.1.0 ([#1743](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1743))
- chore(deps): bump the codeql-action group with 2 updates ([#1742](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1742))
- chore(deps): bump form-data from 3.0.4 to 3.0.5 ([#1741](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1741))
- chore(deps): bump brace-expansion from 1.1.12 to 1.1.22 ([#1740](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1740))
- chore(deps): bump webpack-dev-middleware from 7.4.5 to 7.4.6 ([#1739](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1739))
- chore(deps): bump socket.io-parser from 3.3.4 to 3.3.6 ([#1738](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1738))
- chore(deps): bump mdast-util-from-markdown from 2.0.2 to 2.1.0 ([#1734](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1734))
- chore(deps): bump commander from 15.0.0 to 15.1.0 ([#1736](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1736))
- chore(deps): bump @redocly/openapi-core from 2.72.1 to 2.79.0 ([#1733](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1733))
- chore(deps): bump the codeql-action group with 2 updates ([#1723](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1723))
- chore(deps): bump fs-extra from 11.4.0 to 11.4.1 ([#1725](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1725))
- chore(deps): bump unist-util-visit from 5.1.0 to 5.2.0 ([#1727](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1727))
- chore(deps): bump react-redux from 9.3.0 to 9.3.1 ([#1728](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1728))
- chore(deps): bump joi from 17.13.3 to 17.13.9 ([#1720](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1720))
- chore(deps): bump @redocly/openapi-core from 2.71.0 to 2.72.1 ([#1715](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1715))
- chore(deps): bump sass-loader from 17.0.1 to 17.1.0 ([#1713](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1713))
- chore(deps): bump @apidevtools/json-schema-ref-parser ([#1711](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1711))
- chore(deps): bump the codeql-action group with 2 updates ([#1710](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1710))
- chore(deps): bump openapi-to-postmanv2 from 6.3.3 to 6.4.2 ([#1701](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1701))
- chore(deps): bump react-hook-form from 7.89.0 to 7.91.0 ([#1697](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1697))
- chore(deps): bump @redocly/openapi-core from 2.39.0 to 2.71.0 ([#1686](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1686))
- chore(deps): bump @reduxjs/toolkit from 2.12.0 to 2.13.0 ([#1688](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1688))
- chore(deps): bump the codeql-action group with 2 updates ([#1684](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1684))
- chore(deps): bump body-parser from 1.20.6 to 1.20.9 ([#1682](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1682))
- chore(deps): bump systeminformation from 5.31.17 to 5.33.18 ([#1679](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1679))
- chore(deps): bump postcss-selector-parser from 6.1.4 to 6.1.5 ([#1680](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1680))
- chore(deps): bump fast-uri from 3.1.8 to 3.1.9 ([#1681](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1681))
- chore(deps): bump github/codeql-action/init from 4.38.3 to 4.39.0 ([#1670](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1670))
- chore(deps): bump the react group with 2 updates ([#1672](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1672))
- chore(deps): bump launch-editor from 2.14.1 to 2.14.2 ([#1667](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1667))
- chore(deps): bump github/codeql-action/analyze from 4.38.3 to 4.39.0 ([#1671](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1671))
- chore(deps): bump sass-loader from 17.0.0 to 17.0.1 ([#1660](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1660))
- chore(deps): bump react-live from 4.1.8 to 5.0.1 ([#1663](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1663))
- chore(deps): bump react-hook-form from 7.82.0 to 7.89.0 ([#1664](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1664))
- chore(deps): bump actions/upload-artifact from 7.0.1 to 7.0.2 ([#1657](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1657))
- chore(deps): bump actions/setup-node from 7.0.0 to 7.1.0 ([#1658](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1658))
- chore(deps): bump actions/download-artifact from 8.0.1 to 8.0.2 ([#1659](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1659))
- chore(deps): bump github/codeql-action/init from 4.38.2 to 4.38.3 ([#1665](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1665))
- chore(deps): bump github/codeql-action/analyze from 4.38.2 to 4.38.3 ([#1666](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1666))
- chore(deps): bump handlebars from 4.7.9 to 4.7.10 ([#1650](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1650))
- chore(deps): bump nx from 22.7.8 to 22.7.12 ([#1649](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1649))
- chore(deps): bump source-map-js from 1.2.1 to 1.2.2 ([#1648](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1648))
- chore(deps): bump proxy-addr from 2.0.7 to 2.0.8 ([#1647](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1647))
- chore(deps): bump postcss-selector-parser from 6.1.2 to 6.1.4 ([#1646](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1646))
- chore(deps): bump compression from 1.8.1 to 1.8.2 ([#1645](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1645))
- chore(deps): bump github/codeql-action/init from 4.38.1 to 4.38.2 ([#1639](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1639))
- chore(deps): bump github/codeql-action/analyze from 4.38.1 to 4.38.2 ([#1640](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1640))
- chore(deps): bump the react group with 2 updates ([#1641](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1641))
- chore(deps): bump openapi-to-postmanv2 from 6.3.2 to 6.3.3 ([#1644](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1644))
- chore(deps): bump github/codeql-action/analyze from 4.37.9 to 4.38.1 ([#1637](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1637))
- chore(deps): bump github/codeql-action/init from 4.37.9 to 4.38.1 ([#1636](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1636))
- chore(deps): bump ip-address from 10.4.0 to 10.7.2 ([#1635](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1635))
- chore(deps): bump fast-uri from 3.1.7 to 3.1.8 ([#1638](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1638))
- chore(deps): bump @swc/html from 1.15.46 to 1.16.2 ([#1629](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1629))
- chore(deps): bump colord from 2.9.3 to 2.10.0 ([#1630](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1630))
- chore(deps): bump svgo from 3.3.4 to 3.3.5 ([#1631](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1631))
- chore(deps): bump fast-uri from 3.1.5 to 3.1.7 ([#1622](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1622))
- chore(deps): bump browserslist from 4.28.1 to 4.28.9 ([#1623](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1623))
- chore(deps): bump github/codeql-action/analyze from 4.37.6 to 4.37.9 ([#1627](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1627))
- chore(deps): bump github/codeql-action/init from 4.37.6 to 4.37.9 ([#1628](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1628))
- chore(deps): bump react-redux from 9.2.0 to 9.3.0 ([#1608](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1608))
- chore(deps): bump github/codeql-action/init from 4.37.3 to 4.37.6 ([#1599](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1599))
- chore(deps): bump nanoid from 3.3.16 to 3.3.18 ([#1605](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1605))
- chore(deps): bump github/codeql-action/analyze from 4.37.3 to 4.37.6 ([#1602](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1602))
- chore(deps): bump openapi-to-postmanv2 from 6.0.1 to 6.3.2 ([#1597](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1597))
- chore(deps): bump fs-extra from 11.3.6 to 11.4.0 ([#1596](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1596))

#### :wrench: Maintenance

- chore(deps-dev): bump start-server-and-test from 3.0.11 to 3.0.13 ([#1774](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1774))
- chore(deps-dev): bump @typescript-eslint/parser from 8.72.0 to 8.74.0 ([#1770](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1770))
- chore(deps-dev): bump @babel/core from 8.0.1 to 8.1.2 ([#1737](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1737))
- chore(deps-dev): bump cypress from 16.2.1 to 16.3.0 ([#1735](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1735))
- chore(deps-dev): bump eslint-plugin-prettier from 5.5.6 to 5.5.7 ([#1724](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1724))
- chore(deps-dev): bump @typescript-eslint/eslint-plugin ([#1726](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1726))
- chore(deps-dev): bump lerna from 9.0.7 to 10.1.1 ([#1712](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1712))
- chore: require Node >=22 in engines ([#1719](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1719))
- chore(deps-dev): bump fast-xml-parser from 5.11.2 to 5.12.0 ([#1716](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1716))
- chore(deps-dev): bump cypress from 15.20.1 to 16.2.1 ([#1714](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1714))
- chore(deps-dev): bump playwright from 1.62.1 to 1.64.1 ([#1698](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1698))
- chore(deps-dev): bump prettier from 3.9.4 to 3.9.10 ([#1699](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1699))
- chore(deps-dev): bump @types/lodash from 4.17.25 to 4.17.27 ([#1700](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1700))
- chore(theme): replace crypto-js with an inline SHA-1 ([#1695](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1695))
- chore(deps-dev): bump fast-xml-parser from 5.11.0 to 5.11.2 ([#1687](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1687))
- chore(deps-dev): bump @typescript-eslint/parser from 8.67.0 to 8.72.0 ([#1674](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1674))
- chore(deps-dev): bump @eslint-community/eslint-utils ([#1675](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1675))
- chore(deps-dev): bump docusaurus-plugin-sass from 0.2.6 to 0.2.7 ([#1673](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1673))
- chore(deps-dev): bump pixelmatch from 7.2.0 to 8.0.0 ([#1661](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1661))
- chore(deps-dev): bump lint-staged from 17.5.0 to 17.6.0 ([#1662](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1662))
- chore(deps-dev): bump @types/lodash from 4.17.24 to 4.17.25 ([#1642](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1642))
- chore(deps-dev): bump eslint-plugin-cypress from 7.0.0 to 7.0.2 ([#1643](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1643))
- chore(deps-dev): bump lint-staged from 17.0.4 to 17.5.0 ([#1632](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1632))
- chore(deps-dev): bump fast-xml-parser from 5.10.1 to 5.11.0 ([#1619](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1619))
- chore(deps-dev): bump @typescript-eslint/eslint-plugin ([#1611](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1611))
- chore(deps-dev): bump eslint-plugin-cypress from 3.6.0 to 7.0.0 ([#1615](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1615))
- chore(deps-dev): bump @babel/core from 7.29.7 to 8.0.1 ([#1617](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1617))
- chore(deps-dev): bump @types/pako from 2.0.4 to 3.0.0 ([#1612](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1612))
- chore(deps-dev): bump @typescript-eslint/parser from 6.21.0 to 8.67.0 ([#1610](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1610))
- chore(deps-dev): bump cypress from 15.19.0 to 15.20.1 ([#1609](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1609))
- chore(deps-dev): bump cypress from 15.18.1 to 15.19.0 ([#1601](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1601))
- chore(deps-dev): bump playwright from 1.61.1 to 1.62.1 ([#1600](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1600))
- chore(deps-dev): bump eslint-plugin-jest-dom from 5.5.0 to 5.10.1 ([#1598](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1598))

#### Committers: 12

- 4nuR4g01
- Abir Kolin
- dependabot[bot]
- fly1d
- Jeff Lenamon
- Rene Turcios
- sean0407
- Shriraj Jadhav
- Siarhei Lukashenka
- Steven Serrata
- Thomas
- Toyeshh Medikonda

## 5.2.0 (2026-08-11)

Minor release adding support for OpenAPI 3.2 hierarchical tags. You can now group the sidebar by `tagParent` via `groupPathsBy`, using the new `tags[].parent` field to build nested tag hierarchies. Also includes a theme fix that bundles code snippet language icons locally (no more external icon requests) and a batch of dependency updates.

#### :rocket: New Feature

- feat(plugin): support OpenAPI 3.2 hierarchical tags (`tags[].parent`) ([#1603](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1603))

#### :bug: Bug Fix

- fix(theme): bundle code snippet language icons locally ([#1595](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1595))

#### :robot: Dependencies

- chore(deps): bump the react group across 1 directory with 2 updates ([#1590](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1590))
- chore(deps): bump postman-collection from 5.3.0 to 5.3.1 ([#1591](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1591))
- chore(deps): bump fast-uri from 3.1.4 to 3.1.5 ([#1594](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1594))
- chore(deps): bump github/codeql-action/init from 4.37.2 to 4.37.3 ([#1593](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1593))
- chore(deps): bump github/codeql-action/analyze from 4.37.2 to 4.37.3 ([#1592](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1592))
- chore(deps): bump ip-address from 10.2.0 to 10.4.0 ([#1589](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1589))
- chore(deps): bump nx from 22.6.2 to 22.7.8 ([#1587](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1587))
- chore(deps): bump postcss from 8.5.13 to 8.5.25 ([#1583](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1583))

## 5.1.3 (2026-07-30)

Patch release with two schema-rendering bug fixes: operation pages no longer freeze the browser when a `oneOf`'s branches each declare their own self-referential `discriminator` (surfaced on specs like PANW DLP Data Profiles), and `additionalProperties` now renders correctly inside discriminator map variants. Also includes a batch of dependency updates.

#### :bug: Bug Fix

- fix(theme): prevent infinite recursion from self-referential discriminators ([#1584](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1584))
- fix(theme): handle additionalProperties in map variants ([#1561](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1561))

#### :robot: Dependencies

- chore(deps): bump react-hook-form from 7.81.0 to 7.82.0 ([#1581](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1581))
- chore(deps): bump github/codeql-action/analyze from 4.37.0 to 4.37.2 ([#1579](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1579))
- chore(deps): bump sass-loader from 16.0.8 to 17.0.0 ([#1580](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1580))
- chore(deps): bump actions/checkout from 7.0.0 to 7.0.1 ([#1575](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1575))
- chore(deps): bump github/codeql-action/init from 4.37.0 to 4.37.2 ([#1582](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1582))
- chore(deps): bump sass from 1.101.0 to 1.101.3 ([#1577](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1577))
- chore(deps): bump @docusaurus/* from 3.10.1 to 3.10.2 ([#1574](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1574))
- chore(deps): bump svgo from 3.3.3 to 3.3.4 ([#1570](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1570))
- chore(deps): bump body-parser from 1.20.4 to 1.20.6 ([#1571](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1571))
- chore(deps): bump immutable from 5.1.5 to 5.1.9 ([#1572](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1572))
- chore(deps): bump fast-uri from 3.1.2 to 3.1.4 ([#1573](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1573))
- chore(deps): bump github/codeql-action/init from 4.36.3 to 4.37.0 ([#1564](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1564))
- chore(deps): bump actions/setup-node from 6.4.0 to 7.0.0 ([#1566](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1566))
- chore(deps): bump react-hook-form from 7.79.0 to 7.81.0 ([#1567](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1567))
- chore(deps): bump @redocly/openapi-core from 2.38.0 to 2.39.0 ([#1568](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1568))
- chore(deps): bump github/codeql-action/analyze from 4.36.3 to 4.37.0 ([#1569](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1569))
- chore(deps): bump @redocly/openapi-core from 2.33.0 to 2.38.0 ([#1552](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1552))
- chore(deps): bump github/codeql-action/analyze from 4.36.2 to 4.36.3 ([#1554](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1554))
- chore(deps): bump pako from 2.1.0 to 3.0.1 ([#1556](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1556))
- chore(deps): bump @apidevtools/json-schema-ref-parser ([#1557](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1557))
- chore(deps): bump github/codeql-action/init from 4.36.2 to 4.36.3 ([#1558](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1558))
- chore(deps): bump systeminformation from 5.31.6 to 5.31.17 ([#1559](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1559))
- chore(deps): bump websocket-driver from 0.7.4 to 0.7.5 ([#1560](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1560))

#### :wrench: Maintenance

- chore(deps-dev): bump @types/node from 26.0.1 to 26.1.1 ([#1578](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1578))
- chore(deps-dev): bump fast-xml-parser from 5.8.0 to 5.10.1 ([#1576](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1576))
- chore(deps-dev): bump cypress from 15.18.0 to 15.18.1 ([#1562](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1562))
- chore(deps-dev): bump eslint-plugin-prettier from 5.5.5 to 5.5.6 ([#1565](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1565))
- chore(deps-dev): bump playwright from 1.61.0 to 1.61.1 ([#1553](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1553))
- chore(deps-dev): bump prettier from 3.8.4 to 3.9.4 ([#1555](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1555))

#### Committers: 3

- dependabot[bot]
- Nipunn Koorapati
- Steven Serrata

## 5.1.2 (2026-07-10)

Patch release fixing a regression in nested `anyOf`/`oneOf` schema rendering where branch properties were duplicated across sibling branches.

#### :bug: Bug Fix

- fix(theme): stop duplicating branch properties in nested anyOf/oneOf renders ([#1549](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1549))

#### Committers: 1

- Steven Serrata

## 5.1.1 (2026-07-08)

Patch release with schema rendering and path-matching fixes: branch descriptions now render for `oneOf`/`anyOf` and discriminator mappings, schema normalization is hoisted out of the render path for better performance, and Postman path matchers are ranked by per-segment specificity to prioritize the most specific match. Also includes a batch of dependency updates.

Thanks to [@Mikurosama](https://github.com/Mikurosama) (#1526), [@Compaurum](https://github.com/Compaurum) (#1540), and [@gotson](https://github.com/gotson) (#1525, and for confirming the fix) for reporting the issues addressed in this release.

#### :bug: Bug Fix

- fix(plugin): rank path matchers by per-segment specificity (#1526) ([#1546](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1546))
- fix(theme): render branch descriptions for oneOf/anyOf and discriminator mappings ([#1545](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1545))
- fix(theme): hoist schema normalization out of render path ([#1527](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1527))

#### :robot: Dependencies

- chore(deps): bump sigstore from 4.1.0 to 4.1.1 ([#1541](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1541))
- chore(deps): bump fs-extra from 11.3.5 to 11.3.6 ([#1543](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1543))
- chore(deps): bump @sigstore/core from 3.2.0 to 3.2.1 ([#1538](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1538))
- chore(deps): bump commander from 14.0.3 to 15.0.0 ([#1532](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1532))
- chore(deps): bump preactjs/compressed-size-action from 2.9.1 to 2.10.0 ([#1528](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1528))
- chore(deps): bump actions/cache/restore from 5.0.5 to 6.1.0 ([#1537](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1537))
- chore(deps): bump actions/cache/save from 5.0.5 to 6.1.0 ([#1533](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1533))
- chore(deps): bump actions/cache from 5.0.5 to 6.1.0 ([#1531](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1531))
- chore(deps): bump actions/checkout from 6.0.3 to 7.0.0 ([#1530](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1530))

#### :wrench: Maintenance

- chore(deps-dev): bump cypress from 15.16.0 to 15.18.0 ([#1544](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1544))
- chore(deps-dev): bump @types/node from 26.0.0 to 26.0.1 ([#1542](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1542))
- chore(deps-dev): bump @types/node from 25.9.3 to 26.0.0 ([#1529](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1529))
- chore(deps-dev): bump start-server-and-test from 3.0.5 to 3.0.11 ([#1536](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1536))
- chore(deps-dev): bump playwright from 1.60.0 to 1.61.0 ([#1535](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1535))
- chore(deps-dev): bump prettier from 3.8.3 to 3.8.4 ([#1534](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1534))

#### Committers: 2

- Steven Serrata
- dependabot[bot]

## 5.1.0 (2026-06-24)

Minor release adding configurable schema expansion depth, numerous schema rendering fixes, improved i18n support, Docusaurus v4 readiness work, and a batch of dependency updates. Also fixes the version script to ensure `create-docusaurus-openapi-docs` is always bumped in lockstep with the plugin and theme.

#### :rocket: New Feature

- feat(theme): configurable schema expansion level (#1222) ([#1449](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1449))

#### :bug: Bug Fix

- fix(theme): vendor theme-common/internal usages ahead of Docusaurus v4 (#1140) ([#1502](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1502))
- fix(theme): make i18n strings extractable by write-translations ([#1499](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1499))
- fix(plugin): render OpenAPI 3.1 type unions in schema names (#950) ([#1475](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1475))
- fix(theme): prefill Send API Request from example fields (#544, #1079) ([#1476](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1476))
- fix(plugin): restore menu\_\_list-item--deprecated class on sidebar items ([#1474](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1474))
- fix(theme): align CodeSnippets outer tab with Docusaurus storage slot ([#1464](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1464))
- fix: render nested arrays as Type[][] in Schema tab (#1114) ([#1465](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1465))
- fix: render allOf schemas with additionalProperties:false on every member (#1119) ([#1463](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1463))
- fix(theme): support multiple x-codeSamples per language (#1204) ([#1459](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1459))
- fix(theme): preserve large integer precision in response panel (#1208) ([#1458](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1458))
- fix: dedupe properties when allOf override redefines nested array items (#1218) ([#1457](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1457))
- fix(theme): pre-populate parameter defaults in API explorer form (#1226) ([#1448](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1448))
- fix: skip vendor extensions at the path level (#891) ([#1440](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1440))
- fix(demo): use bracketed admonition title syntax for Docusaurus 3.10 ([#1445](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1445))

#### :memo: Documentation

- docs: document themeConfig.api.schemaExpansion option
- docs: correct categoryLinkSource supported values ([#1447](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1447))
- docs: harmonize top-level README with plugin README ([#1446](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1446))

#### :robot: Dependencies

- chore(deps): bump ws from 7.5.10 to 7.5.11 ([#1514](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1514))
- chore(deps): bump @redocly/openapi-core from 2.32.2 to 2.33.0 ([#1515](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1515))
- chore(deps): bump react-hook-form from 7.75.0 to 7.79.0 ([#1517](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1517))
- chore(deps): bump the react group across 1 directory with 2 updates ([#1503](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1503))
- chore(deps): bump sass from 1.99.0 to 1.101.0 ([#1504](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1504))
- chore(deps): bump @redocly/openapi-core from 2.31.5 to 2.32.2 ([#1505](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1505))
- chore(deps): bump http-proxy-middleware from 2.0.9 to 2.0.10 ([#1511](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1511))
- chore(deps): bump webpack-dev-server from 5.2.4 to 5.2.5 ([#1512](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1512))
- chore(deps): bump github/codeql-action from 4.36.1 to 4.36.2 ([#1506](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1506))
- chore(deps): bump launch-editor from 2.12.0 to 2.14.1 ([#1510](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1510))
- chore(deps): bump @redocly/openapi-core from 2.30.6 to 2.31.5 ([#1497](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1497))
- chore(deps): bump github/codeql-action from 4.35.5 to 4.36.1 ([#1501](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1501))
- chore(deps): bump @reduxjs/toolkit from 2.11.2 to 2.12.0 ([#1498](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1498))
- chore(deps): bump actions/checkout from 6.0.2 to 6.0.3 ([#1500](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1500))
- chore(deps): bump tmp from 0.2.5 to 0.2.7 ([#1490](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1490))
- chore(deps): bump github/codeql-action from 4.35.4 to 4.35.5 ([#1489](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1489))
- chore(deps): bump sass-loader from 16.0.7 to 16.0.8 ([#1486](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1486))
- chore(deps): bump @redocly/openapi-core from 2.30.5 to 2.30.6 ([#1484](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1484))
- chore(deps): bump the react group across 1 directory with 2 updates ([#1477](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1477))
- chore(deps): bump github/codeql-action from 4.35.3 to 4.35.4 ([#1482](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1482))
- chore(deps): bump @redocly/openapi-core from 2.30.3 to 2.30.5 ([#1479](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1479))
- chore(deps): bump fs-extra from 11.3.4 to 11.3.5 ([#1480](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1480))
- chore(deps): bump github/codeql-action from 4.35.2 to 4.35.3 ([#1471](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1471))
- chore(deps): bump @redocly/openapi-core from 2.30.1 to 2.30.3 ([#1469](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1469))
- chore(deps): bump react-hook-form from 7.74.0 to 7.75.0 ([#1468](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1468))
- chore(deps): bump sass from 1.98.0 to 1.99.0 ([#1467](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1467))
- chore(deps): bump fast-uri from 3.1.0 to 3.1.2 ([#1461](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1461))
- chore(deps): bump fast-xml-builder from 1.1.5 to 1.2.0 ([#1460](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1460))
- chore(deps): bump @babel/plugin-transform-modules-systemjs ([#1462](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1462))
- chore(deps): bump ip-address from 10.1.0 to 10.2.0 ([#1456](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1456))
- chore(deps): bump axios from 1.15.1 to 1.16.0 ([#1455](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1455))
- chore(deps): bump react-hook-form from 7.73.1 to 7.74.0 ([#1452](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1452))
- chore(deps): bump @redocly/openapi-core from 2.29.0 to 2.30.1 ([#1453](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1453))
- chore(deps): bump openapi-to-postmanv2 from 6.0.0 to 6.0.1 ([#1454](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1454))

#### :wrench: Maintenance

- chore(deps-dev): bump @types/node from 25.7.0 to 25.9.3 ([#1516](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1516))
- chore(deps-dev): bump @babel/core from 7.29.0 to 7.29.7 ([#1518](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1518))
- chore(deps-dev): bump concurrently from 9.2.1 to 10.0.3 ([#1508](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1508))
- chore(deps-dev): bump semver from 7.8.1 to 7.8.3 ([#1507](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1507))
- chore(deps-dev): bump start-server-and-test from 3.0.2 to 3.0.5 ([#1493](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1493))
- chore(deps-dev): bump fast-xml-parser from 5.7.1 to 5.8.0 ([#1495](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1495))
- chore(deps-dev): bump cypress from 15.15.0 to 15.16.0 ([#1494](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1494))
- chore(deps-dev): bump @types/node from 25.6.0 to 25.7.0 ([#1488](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1488))
- chore(deps-dev): bump cypress and @testing-library/cypress ([#1487](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1487))
- chore(deps-dev): bump playwright from 1.59.1 to 1.60.0 ([#1485](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1485))
- chore(deps-dev): bump lint-staged from 16.4.0 to 17.0.4 ([#1481](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1481))
- chore(deps-dev): bump eslint-plugin-jest from 28.14.0 to 29.15.2 ([#1478](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1478))
- chore(deps-dev): bump cypress from 8.7.0 to 11.2.0 ([#1470](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1470))
- chore(deps-dev): bump pixelmatch from 7.1.0 to 7.2.0 ([#1466](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1466))
- chore(deps-dev): bump eslint-plugin-react-hooks from 7.0.1 to 7.1.1 ([#1450](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1450))
- chore(deps-dev): bump prettier from 3.8.1 to 3.8.3 ([#1451](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1451))

#### Committers: 5

- dependabot[bot]
- Nicu Micle
- Steven Serrata
- Vladislav Nawrocki
- zohuyhieuzo03

## 5.0.2 (2026-05-01)

Routine maintenance release. Bumps Docusaurus to `3.10.1` in the demo and the `create-docusaurus-openapi-docs` scaffolder template (picks up the upstream webpackbar/webpack bundler fix), plus a batch of dependency updates. Also fixes a build error in scaffolded sites caused by an HTML comment in the sample blog post.

#### :bug: Bug Fix

- fix(template): replace `<!--truncate-->` with MDX-safe `{/* truncate */}` in sample blog post so scaffolded sites build under MDX 3 / Docusaurus 3.10

#### :robot: Dependencies

- chore(deps): bump @docusaurus/\* from 3.10.0 to 3.10.1 ([#1442](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1442))
- chore(deps): bump postcss from 8.5.6 to 8.5.13 ([#1441](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1441))
- chore(deps): bump @redocly/openapi-core from 2.25.4 to 2.29.0 ([#1430](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1430), [#1433](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1433))
- chore(deps): bump react-hook-form from 7.72.1 to 7.73.1 ([#1436](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1436))
- chore(deps): bump the react group with 2 updates ([#1426](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1426))
- chore(deps): bump actions/setup-node from 6.3.0 to 6.4.0 ([#1438](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1438))
- chore(deps): bump actions/cache from 5.0.4 to 5.0.5 ([#1431](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1431))
- chore(deps): bump github/codeql-action from 4.35.1 to 4.35.2 ([#1439](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1439))

#### :wrench: Maintenance

- chore(deps-dev): bump fast-xml-parser from 5.5.10 to 5.7.1 ([#1429](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1429), [#1437](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1437))
- chore(deps-dev): bump @types/node from 25.5.0 to 25.6.0 ([#1434](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1434))
- chore(deps-dev): bump start-server-and-test from 3.0.0 to 3.0.2 ([#1428](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1428))
- chore(deps-dev): bump eslint-plugin-react-hooks from 4.6.2 to 7.0.1 ([#1427](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1427))

#### Committers: 2

- dependabot[bot]
- Steven Serrata

## 5.0.1 (2026-04-14)

Patch release with a new scaffolding CLI, performance improvements, compatibility fixes for Docusaurus 3.10.0 strict admonition syntax, and a security fix for axios CVEs.

#### :rocket: New Feature

- feat: add create-docusaurus-openapi-docs CLI package ([#1413](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1413))

#### :bug: Bug Fix

- Fix deprecation notice for Docusaurus 3.10.0 strict admonition syntax ([#1423](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1423))
- fix: rename experimental_faster to faster, remove --ignore from canary ([#1415](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1415))
- fix: update axios resolution to ^1.15.0 to address critical CVEs

#### :running_woman: Performance

- perf: use Clipboard API ([#1416](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1416))

#### :robot: Dependencies

- chore(deps): bump follow-redirects from 1.15.11 to 1.16.0 ([#1424](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1424))
- chore(deps): bump unist-util-visit from 5.0.0 to 5.1.0 ([#1422](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1422))
- chore(deps): bump commander from 12.1.0 to 14.0.3 ([#1421](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1421))
- chore(deps): bump react-hook-form from 7.72.0 to 7.72.1 ([#1409](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1409))

#### :wrench: Maintenance

- chore(deps-dev): bump @typescript-eslint/eslint-plugin ([#1419](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1419))
- chore(deps-dev): bump eslint-plugin-cypress from 2.15.2 to 3.6.0 ([#1420](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1420))
- chore(deps-dev): bump nodemon from 2.0.22 to 3.1.14 ([#1408](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1408))
- chore(deps-dev): bump @types/lodash from 4.17.23 to 4.17.24 ([#1406](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1406))
- chore(deps-dev): bump lint-staged from 11.2.6 to 16.4.0 ([#1411](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1411))
- chore(deps-dev): bump eslint-plugin-testing-library from 6.5.0 to 7.16.2 ([#1410](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1410))

#### Committers: 4

- dependabot[bot]
- Florian Lefebvre
- Ollie Monk
- Steven Serrata

## 5.0.0 (2026-04-08)

**Breaking Change:** Minimum Docusaurus version is now `3.10.0`. Users on Docusaurus 3.5–3.9 must upgrade before updating to this release.

This release adapts to the Tabs context API refactor in Docusaurus 3.10.0, upgrades core dependencies (`@redocly/openapi-core` v1→v2, `openapi-to-postmanv2` v5→v6), and includes numerous bug fixes, new features, and dependency updates.

#### :boom: Breaking Change

- Minimum Docusaurus peerDependency bumped from `^3.5.0` to `^3.10.0`
- Updated internal Tabs API to use `useTabsContextValue` + `TabsProvider` context pattern

#### :rocket: New Feature

- feat(demo): modernized styles with swappable palettes and runtime theme switcher ([#1371](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1371))
- feat(i18n): make QualifierMessage strings translatable ([#1364](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1364))
- feat(theme): add requestCredentials option for API requests ([#1300](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1300))

#### :bug: Bug Fix

- fix: update Tabs API for Docusaurus 3.10.0 compatibility ([#1398](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1398))
- fix(cli): pass pluginInstances to getPluginConfig to support non-array plugins (#1246) ([#1384](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1384))
- fix(request-schema): render example/examples tabs for request bodies and callbacks ([#1370](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1370))
- fix(explorer): respect encoding.contentType for multipart/form-data parts ([#1369](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1369))
- fix(sidebars): use startsWith to extract basePath instead of split ([#1368](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1368))
- fix(params): display const value in parameter description and Try It form ([#1367](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1367))
- fix(explorer): encode RFC 3986 reserved chars in query parameter values ([#1366](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1366))
- fix(license): support SPDX identifier field in OAS v3.1.0 License Object ([#1365](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1365))
- fix: add React 19 / SSR compatibility guards ([#1363](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1363))
- fix(theme): guard against unknown parameter `in` values to prevent crash ([#1360](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1360))
- fix(plugin): generate unique sidebar keys for tagGroup items ([#1317](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1317))
- fix(theme): improve accessibility of api explorer controls ([#1325](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1325))
- fix(theme): add path-browserify webpack fallback for browser bundling ([#1344](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1344))
- fix(theme): handle nested discriminators in allOf structures ([#1303](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1303))
- fix: handle allOf with incompatible types ([#1308](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1308))
- fix(plugin): support template-aware OpenAPI path binding ([#1311](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1311))
- fix(theme): show dropdown for enum parameters wrapped in allOf ([#1301](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1301))
- fix(theme): render code tag in Response placeholder message ([#1299](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1299))

#### :test_tube: Testing

- test(demo): add regression test for oneOf $ref to allOf-composed schemas in requestBody ([#1396](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1396))

#### :robot: Dependencies

- chore(deps): bump actions/checkout from 4.2.2 to 6.0.2 ([#1392](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1392))
- chore(deps): bump actions/cache from 3.4.3 to 5.0.4 ([#1394](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1394))
- chore(deps): bump actions/download-artifact from 4.2.1 to 8.0.1 ([#1393](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1393))
- chore(deps): bump actions/setup-node from 2.5.2 to 6.3.0 ([#1391](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1391))
- chore(deps): bump google-github-actions/auth from 2.1.12 to 3.0.0 ([#1390](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1390))
- chore(deps): bump @redocly/openapi-core from 2.25.3 to 2.25.4 ([#1389](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1389))
- chore(deps): bump @apidevtools/json-schema-ref-parser ([#1386](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1386))
- chore(deps): bump sass-loader from 16.0.6 to 16.0.7 ([#1385](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1385))
- chore(deps): bump ajv from 6.12.6 to 6.14.0 ([#1383](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1383))
- chore(deps): bump lodash from 4.17.23 to 4.18.1 ([#1382](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1382))
- chore(deps): upgrade eslint 7 → 8 and update related plugins
- chore(deps): bump slugify from 1.6.6 to 1.6.9 ([#1381](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1381))
- chore(deps): bump xml-formatter from 3.6.7 to 3.7.0 ([#1380](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1380))
- chore(deps): bump sass from 1.97.2 to 1.98.0 ([#1374](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1374))
- chore(deps): bump allof-merge from 0.6.7 to 0.6.8 ([#1373](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1373))
- chore(deps): bump openapi-to-postmanv2 from ^5.0.0 to ^6.0.0 ([#1362](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1362))
- chore(deps): upgrade @redocly/openapi-core from v1 to v2 ([#1361](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1361))
- chore(deps): bump chalk from 4.1.2 to 5.6.2 ([#1357](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1357))
- chore(deps): bump postman-collection from 5.2.0 to 5.3.0 ([#1358](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1358))
- chore(deps): bump path-to-regexp from 0.1.12 to 0.1.13 ([#1354](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1354))
- chore(deps): bump @apidevtools/json-schema-ref-parser ([#1352](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1352))
- chore(deps): bump react-hook-form from 7.71.1 to 7.72.0
- chore(deps): bump handlebars from 4.7.8 to 4.7.9 ([#1347](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1347))
- chore(deps): bump fs-extra from 11.3.3 to 11.3.4 ([#1337](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1337))
- chore(deps): bump clsx from 1.2.1 to 2.1.1 ([#1338](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1338))
- chore(deps): bump the react group with 2 updates ([#1342](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1342))
- chore(deps): bump immutable from 5.1.4 to 5.1.5 ([#1323](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1323))
- chore(deps): bump svgo from 3.3.2 to 3.3.3 ([#1324](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1324))
- chore(deps): bump flatted from 3.3.3 to 3.4.2 ([#1330](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1330))
- chore(deps): bump qs from 6.14.1 to 6.14.2 ([#1310](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1310))

#### :wrench: Maintenance

- chore(deps-dev): bump fast-xml-parser from 5.5.9 to 5.5.10 ([#1388](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1388))
- chore(deps-dev): bump @babel/core from 7.28.6 to 7.29.0 ([#1387](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1387))
- chore(deps-dev): bump eslint-plugin-testing-library from 4.12.4 to 6.5.0 ([#1379](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1379))
- chore(deps-dev): bump pixelmatch from 5.3.0 to 7.1.0 ([#1378](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1378))
- chore(deps-dev): bump playwright from 1.58.2 to 1.59.1 ([#1377](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1377))
- chore(deps-dev): bump fast-xml-parser from 5.5.7 to 5.5.9 ([#1376](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1376))
- chore(deps-dev): bump prettier from 3.8.0 to 3.8.1 ([#1375](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1375))
- chore(deps-dev): bump playwright from 1.57.0 to 1.58.2 ([#1372](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1372))
- chore(deps-dev): bump @types/node from 17.0.45 to 25.5.0 ([#1356](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1356))
- chore(deps-dev): bump start-server-and-test from 1.15.5 to 3.0.0 ([#1351](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1351))
- chore(deps-dev): bump lerna from 8.2.4 to 9.0.7
- chore(deps-dev): bump eslint-plugin-jest from 25.7.0 to 28.14.0
- chore(deps-dev): bump eslint-plugin-jest-dom from 3.9.4 to 5.5.0 ([#1339](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1339))
- chore(deps-dev): bump husky from 7.0.4 to 9.1.7 ([#1343](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1343))
- chore(deps-dev): bump fast-xml-parser from 4.5.3 to 5.5.7 ([#1329](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1329))

#### Committers: 5

- dependabot[bot]
- Emmanuel Ferdman
- Emmanuel Roussel
- Steven Serrata
- vabrosimov

## 4.7.1 (2026-01-27)

Hotfix release for build error in v4.7.0.

#### :bug: Bug Fix

- fix(theme): use import type for plugin type imports ([#1292](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1292))

## 4.7.0 (2026-01-27)

Major performance improvement: The new `externalJsonProps` option (enabled by default) dramatically reduces build times and bundle sizes by externalizing large JSON props from MDX files.

- New `externalJsonProps` plugin option significantly improves build performance
- Sticky positioning for the API Explorer right panel improves UX on long API pages
- Dynamic request body updates when switching anyOf/oneOf tabs

#### :rocket: New Feature

- feat(plugin): add externalJsonProps option (enabled by default) to improve build performance ([#1279](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1279))
- feat(theme): add sticky positioning to API Explorer right panel ([#1288](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1288))
- feat: dynamically update request body when anyOf/oneOf tab changes ([#1287](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1287))

#### :bug: Bug Fix

- fix: render inline enum values in anyOf schemas ([#1286](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1286))
- fix: generate correct examples for different request content types ([#1284](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1284))

#### :house: Refactoring

- refactor: change plugin and theme types.ts to types.d.ts ([#1281](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1281))
- refactor: externalize using create() and drop size threshold requirement ([#1280](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1280))

#### :memo: Documentation

- docs: sync README and intro.mdx with plugin docs

#### :robot: Dependencies

- chore(deps): bump lodash from 4.17.21 to 4.17.23 ([#1282](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1282))

#### Committers: 3

- dependabot[bot]
- Ollie Monk
- Steven Serrata

## 4.6.0 (Jan 16, 2026)

High level enhancements

- Initial i18n (internationalization) support for translating UI labels
- New `authPersistence` option to control credential storage (sessionStorage, localStorage, or disabled)
- OpenAPI 3.1 `schema.examples` array support in example generation and API Explorer
- New `showInfoPage` option to disable info page generation
- New `maskCredentials` plugin option to mask sensitive data in generated docs
- New `--schema-only` CLI flag for generating only schema documentation
- Customizable `requestTimeout` in ThemeConfig for API requests

Other enhancements and bug fixes

- feat(theme): add initial i18n support ([#1210](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1210))
- feat: translate additional labels ([#1221](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1221))
- feat: implement authPersistence in ThemeConfig ([#1273](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1273))
- feat(api-explorer): add OpenAPI 3.1 schema.examples support ([#1269](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1269))
- feat: support schema.examples array in example generator ([#1270](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1270))
- Support schema property examples (extract) ([#1198](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1198))
- feat: add showInfoPage option to disable info page generation ([#1272](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1272))
- Add maskCredentials as a pluginOption ([#1212](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1212))
- feat: add CLI option for schema-only generation ([#1228](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1228))
- Improve API request error handling and add support for customizing requestTimeout ([#1267](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1267))
- feat: display format for oneOf primitive arms ([#1268](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1268))
- feat: support const in example generation ([#1260](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1260))
- 'multipart/form-data' body: Add posibility to render file array and form object example via LiveEditor ([#1266](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1266))
- Support both curl and bash code tab highlight ([#1195](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1195))
- fix: allow Send API Request button with proxy-only configuration ([#1274](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1274))
- fix: handle undefined when outputDir doesn't contain docPath ([#1271](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1271))
- fix: improve placeholder assignment in CodeSnippets component ([#1256](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1256))
- bugfix: nested oneOf/anyOf inside allOf ([#1250](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1250))
- Fix nested anyOf/oneOf schema rendering with lazy tabs ([#1248](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1248))
- fix: properly encode parameters ([#1202](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1202))
- Fix schema output missing when using allOf within array items ([#1197](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1197))
- fix(webhooks): use event name when summary missing ([#1193](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1193))
- Add allOf required spec and fix items branch ([#1190](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1190))
- Fix incorrectly encoded heading ([#1149](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1149))
- Improve error handling when spec isn't valid ([#1200](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1200))
- refactor: use docusaurus sidebar types ([#1220](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1220))
- docs: explain swizzling DocCard ([#1207](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1207))
- docs: expand list of ignored vendor extensions ([#1184](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1184))

## 4.5.1 (Jun 27, 2025)

High level enhancements

- Various bug fixes

Other enhancements and bug fixes

- Fix Postman request initialization ([#1181](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1181))
- Add AGENTS guidelines ([#1179](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1179))

## 4.5.0 (Jun 27, 2025)

High level enhancements

- Support const values, null type, and vendor extensions for sidebar order
- Improve schema support for array items, type, and format

Other enhancements and bug fixes

- docs: update compatibility for docusaurus 3.8.1 ([#1177](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1177))
- chore(demo): upgrade Docusaurus to v3.8.1 ([#1176](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1176))
- chore: add typings and remove placeholders ([#1175](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1175))
- fix types for plugin openapi ([#1174](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1174))
- refactor: replace Map type with Record ([#1173](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1173))
- refactor(theme): clean up type definitions ([#1172](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1172))
- refactor: change ResponseSamples to CodeSamples ([#1162](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1162))
- refactor: refactor request and response example ([#1161](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1161))
- Change the tab label of anyOf/oneOf ([#1167](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1167))
- docs: fix typos and tables ([#1170](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1170))
- chore: restrict workflows to main repo ([#1169](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1169))
- [Enhancement] Add vendor extension support for positioning sidebar items ([#1160](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1160))
- feat: support allOf, anyOf, and oneOf schemas with properties in array items ([#1156](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1156))
- feat: support null type ([#1155](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1155))
- Add support for apiKey in query and cookie param ([#1151](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1151))
- Add type and format to schema ([#1148](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1148))
- feat: support const for OAS 3.1.1 ([#1143](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1143))

## 4.4.0 (May 2, 2025)

High level enhancements

- Extend template support to info, tag and schema docs
- Add support for Server-Sent Events (SSE) to API Explorer
- Various bug fixes

Other enhancements and bug fixes

- conditionally apply info template ([#1137](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1137))
- Fixes for enums with no type and anyof/oneof schemas ([#1136](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1136))
- fix: add discriminator empty subschema and safeguard check in DiscriminatorNode ([#1133](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1133))
- feat: add support to info, and tag, and schema custom tamplates ([#1122](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1122))
- Pin GitHub Actions ([#1131](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1131))
- fix linter errors
- Pin github actions ([#1124](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1124))
- Update deploy-preview.yml
- Update deploy-live.yml
- Pin github actions ([#1118](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1118))
- add httpbin.org spec to examples ([#1117](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1117))
- Add support for Server-Sent Events (SSE) in API Explorer and configuration ([#1041](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1041))

## 4.3.7 (Mar 12, 2025)

Bug fixes

- Fix check for empty children ([#1108](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1108))

## 4.3.6 (Mar 7, 2025)

High level enhancements

- downloadUrl option is now available to all API entities, previously only "info" pages ([#1094](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1094))

Other enhancements and bug fixes

- Remove URL plugin and fallback from webpack config ([#1098](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1098))
- Don't double encode application/json requestBody examples ([#1100](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1100))
- Return fragment for empty discriminator tab children ([#1099](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1099))
- Check for body content length ([#1091](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1091))

## 4.3.5 (Feb 20, 2025)

High level enhancements

- Bug fixes

Other enhancements and bug fixes

- add missing buffer and url modules ([#1089](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1089))
- correct check null/undefined for minimum and maximum ([#1087](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1087))
- fix: remove node.js dependency in browser ([#1081](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1081))

## 4.3.4 (Feb 12, 2025)

High level enhancements

- Expands support for parameter serialization, including support for more parameter styles and encoding formats.

Other enhancements and bug fixes

- update intro doc
- Expand support for parameter serialization ([#1078](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1078))

## 4.3.3 (Jan 29, 2025)

High level enhancements

- Improve handling of params items in API Explorer
- Fix react peer dependency in plugin

Other enhancements and bug fixes

- add react 19 to plugin peer dependencies ([#1074](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1074))
- prevent default behavior on handleAddItem ([#1073](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1073))

## 4.3.2 (Jan 24, 2025)

High level enhancements

- Add support for JSON Schema `null` type
- Improve handling of required fields in request bodies
- Normalize response body arrays to improve consistency

Other enhancements and bug fixes

- add support for json schema null type ([#1068](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1068))
- allow default body to satisfy required ([#1067](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1067))
- normalize body array instead of returning literal ([#1066](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1066))
- Upgrade demo and packages to support 3.7.0 ([#1064](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1064))

## 4.3.1 (Dec 17, 2024)

High level enhancements

- Mask credentials in API Explorer generated code snippets.

Other enhancements and bug fixes

- Handle case where auth options are combined ([#1051](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1051))
- Hide credentials from generated code snippets ([#1050](https://github.com/PaloAltoNetworks/

## 4.3.0 (Dec 10, 2024)

High level enhancements

- Added support for Docusaurus v3.6, which enables Docusaurus Faster for improved build and development performance ([#1003](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1003))

Other enhancements and bug fixes

### Features/Enhancements

- Support discriminator with no parent/shared properties ([#1040](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1040))
- Reintroduce password type to auth inputs ([#1039](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1039))
- Address HTML minifier warnings caused by malformed MDX and HTML ([#1033](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1033))
- Remove unused global selector and class name selector ([#1031](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1031))
- Adjust top to better align response schema details marker ([#1029](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1029))
- Add admonition support to descriptions/summaries ([#1016](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1016))
- Added an --all-versions flag to gen-api-docs and clean-api-docs ([#1018](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1018))
- fix: add back @hookform/error-message as a regular dep ([#1023](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1023))
- fix: move dependencies to peer dependencies ([#1019](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1019))
- Update version matrix
- Support schemas with array of types ([#1017](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1017))

## 4.2.0 (Nov 1, 2024)

High level enhancements

- Massive refactor of plugin and theme that dramatically optimizes and reduces generated MDX.
- Added sample JSON code snippet component to schema pages.
- Improvements to how allOf, additonalProperties and discriminators are processed/handled.

Other enhancements and bug fixes

### Features/Enhancements

- **discriminators**
  - Improve handling of discriminators ([#1009](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1009))
- **schema**
  - Migrate schema page to Schema component and refactor layout ([#1001](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/1001))
  - Refactor to use new theme components
  - Add new RequestSchema and Schema components
- **additional properties**
  - Add additionalProperties examples to tests
  - Support object as primitive additional properties
  - Improve Items support for allOf and primitives
- **allOf handling**
  - Refactor items allOf to new pattern/library
  - Extend allOf tests
  - Migrate to allof-merge library to improve merging
  - Improve handling of top-level primitives
  - Improve support for allOf
  - Avoid returning on first schema match and improve support for AnyOneOf
- **UI/UX improvements**
  - Implement skeleton loader component
  - Try lazy loading on all
  - Implement lazy loading without BrowserOnly
  - Render loading spinner instead of text
  - Add language tabs back
  - Add default logo for http and shell
  - Add margin top to enum descriptions
  - Change label from generated to auto
  - Add Summary component, cleanup PropertyDiscriminator and SchemaNodeDetails
  - Rename Edge to SchemaEdge and fix props and types
  - Rename SchemaComponent to SchemaNode
  - Cleanup Properties and add missing props
  - Port x-enumDescription fix from [#981](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/981)
  - Add additional schema support to edge
  - Support single mime type schemas
  - Make props optional
  - Add DetailsNode component and markdown rendering for description and qualifier
  - Add StatusCodes component
  - Use ExecutionEnvironment to avoid SSR
  - Render ParamsDetails client-side
  - Add response examples
  - Add ResponseExamples component
  - Import new ResponseSchema component
  - Switch to new ResponseSchema component
  - Add new ResponseSchema component
  - Reduce params details to single component for all types
  - Switch to docusaurus Details component
  - Fix details summaries
  - Add ParamsDetails to imports
  - Refactor createParamsDetails to use component
  - Add className to Props
  - Add new ParamsDetails component

### Bug Fixes

- **allOf items**
  - [Fix] All of items in array for API response ([#995](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/995))
  - Fix linter errors
  - Update test snapshot
  - Fix create allof request/response samples
- **empty language tabs**
  - Fix bug in CodeSnippets component ([#988](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/988))
- **contact info**
  - Fix bug in createContactInfo.ts, protocol was set to mailto even though it was a URL ([#992](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/992))
- **import names**
  - Fix import name

### Refactoring

- **schema**
  - Refactor create schema tests to cypress ([#997](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/997))
  - Rename 'from schema' to 'generated' and cleanup examples
- **imports**
  - Remove unused imports
  - Cleanup API doc template imports
  - Update imports
  - Remove unused imports
  - Update imports
- **code cleanup**
  - Remove unused import
  - Cleanup AdditionalProperties types and logic
  - Cleanup PropertyDiscriminator and Markdown types
  - Cleanup code comments
  - Remove unnecessary div
  - Revert CSR experiment
  - Remove unnecessary div
  - Remove code comment

### Other

- **internal**
  - Migrate branch 'main' into params-details
  - Update build-perf.yml
  - Update build-perf.yml

## 4.1.0 (Oct 4, 2024)

High level enhancements

- Added support for rendering schema item example (#985)
- Improved support for enum descriptions (#981 and #951)
- Added support for `sidebarGenerators` (#963)
- Added OpenAPI 3.1 webhooks support (#961)
- Improved code snippets support(#945 and #984)

Other enhancements and bug fixes

- Merge pull request #985 from PaloAltoNetworks/edge-allof
  - Combined merged schema with original to ensure no properties are lost
  - Add support for rendering example to SchemaItem
- Merge pull request #984 from PaloAltoNetworks/fix-code-snippet-scroll
  - Adjust offset for glow effect around active tab
  - Avoid scrolling if first item in scroll area
  - Use scrollLeft to avoid scrolling entire page to active code tab
- Merge pull request #981 from tuanpt-0634/support-schema-enum-descriptions
  - Support enum descriptions in schema object
- Merge pull request #971 from robbieaverill/children-reactnode
  - Restore fallback to empty string when children is falsy
  - Revert string casting in plugin utils
  - Revert changes to plugin guard() and render() methods, they will not accept ReactNode
  - Children interface is now ReactNode, theme utility methods are deprecated in favour of plugin methods
- Merge pull request #969 from tuanpt-0634/fix_button_show_optional_parameters
  - Fix change type of Show optional parameters button
- Merge pull request #963 from robbieaverill/feature/custom-doc-item-generator
  - Move createDocItem() into a `sidebarGenerators` object
  - Add line-through style to deprecated sidebar items
  - Add support for custom sidebar DocItem generators supporting customisation
  - Add markdownGenerators example and update docs
- Merge pull request #961 from PaloAltoNetworks/webhooks
  - Add example OpenAPI 3.1 petstore
  - Add support for OpenAPI 3.1 webhooks
- Merge pull request #960 from PaloAltoNetworks/deprecation-notice
  - Fix deprecation notice
- Merge pull request #958 from PaloAltoNetworks/default-values
  - Ensure description comes before qualifier and default value
  - Render default value after description
  - Fix defaultValue and cleanup unused code
  - Update packages
  - Apply changes to ParamsItem
  - Render default value as string literal instead of markdown
  - Fix curl logoClass
- Merge pull request #957 from PaloAltoNetworks/security-schemes
  - Apply border radius to summary
- Merge pull request #951 from omonk/ollie.monk/x-enumDescriptions
  - Add missing security schemes component
  - Enum => Enum Value
- Merge pull request #954 from Olexandr88/patch-1
  - Update README
- Merge pull request #952 from PaloAltoNetworks/language-options
  - Remove unused import
  - Update languageTabs and styling docs
  - Remove log
  - Fix type
  - Use x-enumDescriptions in UI
  - Merge user-defined languageTabs options
- Merge pull request #949 from PaloAltoNetworks/method-endpoint
  - Import hooks from theme
- Merge pull request #945 from PaloAltoNetworks/language-tabs
  - Add fallback in case language not already in localStorage
  - Auto scroll to default language
  - Use first variant in variants array as default
  - Define defaultValue for language and add code comments to improve clarity
  - Convert python styles to CSS
  - Expand supported languages in demo
  - Demonstrate overriding language tab styles
  - Add additional language tab styles
  - Add function for generating languageSet
  - Add missing languages
  - Add advanced topics
  - Add BrowserWindow component
  - Update workflows
- Merge pull request #939 from omonk/context-aware-method-endpoint-render
- Merge pull request #944 from robbieaverill/fix-oneof-within-anyof
- Merge pull request #943 from PaloAltoNetworks/dependabot/github_actions/dot-github/workflows/actions/download-artifact-4.1.7
  - Add example of oneOf within anyOf to "Tests" in demo
  - Fix bug where oneOf within anyOf would not be rendered in request schemas
  - Bump actions/download-artifact from 3 to 4.1.7 in /.github/workflows
  - Fix linting
  - Fix linting
  - Do not render serverUrl on callbacks MethodEndpoint component
- Merge pull request #937 from PaloAltoNetworks/layout-paginator
  - Conditionally set col width for API doc layout
- Merge pull request #931 from IanVS/docusaurus-35-version
  - Update dependencies for docusaurus 3.5+

## 4.0.1 (Aug 22, 2024)

High level enhancements

- Improved support for rendering discriminator properties

Other enhancements and bug fixes

- Merge pull request #927 from PaloAltoNetworks/discriminator-no-mapping
- add test cases for discriminator
- add discriminator test spec
- handle discriminators with no mapping as simply property
- Add additional oneOf tests ([#924](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/924))

## 4.0.0 (Aug 20, 2024)

High level enhancements

- Introduce support for Docusaurus 3.5.0+

> Note that this breaks backward compatibility and users will need to update their Docusaurus installation to 3.5.0 or later to use this version of the plugin.

Other enhancements and bug fixes

- Introduce support for Docusaurus 3.5.0+ ([#919](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/919))

## 3.0.2 (Aug 14, 2024)

High level enhancements

- Various bug fixes and support for allOf, anyOf, oneOf.

Other enhancements and bug fixes

- Ensure same-level properties and allOf are rendered ([#904](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/904))
- statically set generated date and date-time example value ([#901](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/901))
- Fix support for example summaries ([#898](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/898))
- Support anyOf/oneOf schema descriptions ([#897](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/897))
- Check if the outputDir exists before attempting to create the versions.json file ([#892](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/892))
- Add object primitive support to createAnyOneOf ([#895](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/895))

## 3.0.1 (Jul 3, 2024)

High level enhancements

- Fixed regression bug

Other enhancements and bug fixes

- Fall back to languageSet if no languageTabs provided ([#871](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/871))

## 3.0.0 (Jul 3, 2024)

First official v3 release!

- Added support for Docusaurus v3.0.1 - v3.4.0 (and hopefully beyond)
- Complete feature parity with v2.2.0 including bug fixes

Other enhancements and bug fixes

- Support absolute or relative downloadUrl ([#865](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/865))
- fix typo in attribute ([#864](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/864))
- uncomment version dropdown styles ([#863](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/863))
- Support flexible code snippet ordering and options ([#862](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/862))
- migrate back to canonical postman deps ([#860](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/860))
- Support custom downloadUrl for versions ([#859](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/859))
- [V3] Fix tagGroup display when showSchemas is configured ([#852](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/852))
- check to avoid tagGroup config before concat operation, api, schemas ([#853](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/853))
- handle various additionalProperties cases ([#803](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/803))
- cleanup legacy ApiDemoPanel component
- cleanup legacy docusaurus config
- upgrade to docusaurus 3.4.0 ([#850](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/850))
- support empty object schema type ([#849](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/849))
- ensure readOnly/writeOnly are evaluated first ([#848](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/848))
- transparent bg color when showing placeholder ([#847](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/847))
- Bug/set accept ([#846](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/846))
- Implement the `x-tags` extension for schema objects ([#837](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/837))
- fix col row padding footer&pagination ([#810](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/810))
- Update index.tsx ([#839](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/839))
- fix: markdown table within the description attribute cannot be rendered correctly ([#831](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/831))
- upgrade demo to docusaurus 3.3.2 ([#822](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/822))
- add missing types and cast ref to LegacyRef ([#818](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/818))
- Add option to disable frontmatter api prop compression ([#800](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/800))
- preventing to send form onClick left/right arrows in SchemaTabs component ([#796](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/796))
- Ensure sidebars.ts and schemas are properly cleaned ([#817](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/817))
- changed theme and plugin to headings ([#786](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/786))
- Allow custom plugin to render ([#784](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/784))
- Remove scrollbar width for Tab components ([#785](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/785))

## 3.0.0-beta.10 (Mar 25, 2024)

High level enhancements

- Various bugfixes

Other enhancements and bug fixes

- use inline to remove p tag ([#779](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/779))
- upgrade lerna to 8.1.2 ([#778](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/778))

## 3.0.0-beta.9 (Mar 22, 2024)

High level enhancements

- bugfix

Other enhancements and bug fixes

- ensure correct eval of required properties with allOf ([#771](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/771))

## 3.0.0-beta.8 (Mar 21, 2024)

High level enhancements

- Various bug fixes

Other enhancements and bug fixes

- Fix allOf schema qualifier and type ([#766](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/766))
- Ensure qualifiers are rendered for polymorphic/primitive properties ([#765](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/765))
- uncomment line preventing grouping by operation tags ([#764](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/764))
- ensure resize observer is calculated once per frame to avoid loops ([#763](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/763))

## 3.0.0-beta.7 (Mar 20, 2024)

High level enhancements

- Improve OpenAPI 3.1 support

Other enhancements and bug fixes

- fix import/eslint errors
- [bugfix] Ensure 0 and false are guarded correctly and add deprecated support to params ([#754](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/754))
- Upgrade OpenAPI parsers ([#749](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/749))

## 3.0.0-beta.6 (Mar 15, 2024)

High level enhancements

- Improve x-codeSamples support
- Add support for generating schemas
- Add support for using x-tagGroup to generate sidebar

Other enhancements and bug fixes

- upgrade prettier
- V2 feature parity ([#742](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/742))
- upgrade to docusaurus 3.1.1 ([#740](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/740))
- fix: markdown pages heading creation ([#716](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/716))
- Fix x-codeSamples load when switching language tabs in V3 ([#706](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/706))

## 3.0.0-beta.5 (Jan 18, 2024)

High level enhancements

- Add support for x-CodeSamples
- Add callbacks support
- Add markdown support to example/examples summary
- Remove deprecated node packages from generated snippets

Other enhancements and bug fixes

- Add support to x-codeSamples in v3 ([#701](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/701))
- Add Callbacks Support to V3 ([#700](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/700))
- Remove deprecated node packages ([#699](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/699))
- Add markdown support to example summary ([#690](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/690))

## 3.0.0-beta.4 (Jan 5, 2024)

High level enhancements

- Improve Typescript coverage of theme components
- Fix syntax highlighting

Other enhancements and bug fixes

- [V3] Refactor theme package to Typescript ([#684](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/684))
- Prepare release v3.0.0-beta.3 ([#682](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/682))
- upgrade prettier
- install prettier plugin ([#681](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/681))
- [V3] Improved Docusaurus 3 compatibility ([#677](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/677))
- Prepare release v3.0.0-beta.2 ([#668](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/668))
- Port v2 changes/fixes into v3 ([#667](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/667))

## 3.0.0-beta.3 (Dec 13, 2023)

High level enhancements

- Improve Docusaurus 3 compatibility
- Upgrade to Docusaurus 3.0.1

Other enhancements and bug fixes

- upgrade prettier
- install prettier plugin ([#681](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/681))
- [V3] Improved Docusaurus 3 compatibility ([#677](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/677))
- Prepare release v3.0.0-beta.2 ([#668](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/668))
- Port v2 changes/fixes into v3 ([#667](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/667))

## 3.0.0-beta.2 (Dec 1, 2023)

High level enhancements

- Port recent v2 changes/fixes into v3 ([#667](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/667))

## 3.0.0-beta.1 (Nov 17, 2023)

High level enhancements

- First beta release for v3.0.0

Other enhancements and bug fixes

- update v2.0.0 refs to v3.0.0
- update createSchema snapshot
- support v3.0.0 canary releases
- bump version to 3.0.0-beta.0
- re-enable all API docs
- convert contact info to markdown, update lessThan regex and escape description
- initial refactor
- Update README.md

## 2.0.0 (Nov 13, 2023)

High level enhancements

- First v2.0.0 stable release!

> Currently only compatible with Docusaurus v2.4.1 -> v2.4.3

Other enhancements and bug fixes

- upgrade to react 18 and demo docusaurus to 2.4.3 ([#656](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/656))
- allow upgrade to react 18 ([#651](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/651))
- stop docusaurus support at v2.4.0 ([#650](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/650))

## 2.0.0-beta.5 (Oct 23, 2023)

High level enhancements

- Extend charset support for application/json
- Improve webhook API page layout

Other enhancements and bug fixes

- Improve webhook layout ([#646](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/646))
- update deprecation message ([#644](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/644))
- allow charset support for application/json ([#643](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/643))
- Reuse `createAnyOneOf` while creating a property ([#628](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/628))
- Use `sass-loader` module as dependency ([#639](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/639))
- Remove react nextui dependency in v2.0.0 ([#641](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/641))

## 2.0.0-beta.4 (Sep 29, 2023)

High level enhancements

- Expand capacity for building large sites by compressing frontmatter api property.

Other enhancements and bug fixes

- Fix `makeRequest()` for `formdata` request type ([#625](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/625))
- [UI] Cleanup schema item and explorer panel caret alignment ([#624](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/624))
- revert v2.0.0 schema styles
- Add support for anyOf properties and apply DRY to createSchema ([#582](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/582))
- Adds compression support to frontmatter api prop ([#606](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/606))
- Unify tabs naming ([#612](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/612))
- [Enhancement] Introduce new theme component names: ApiExplorer, CodeSnippets ([#577](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/577))
- Use SchemaItem to render leaf discriminator properties/nodes ([#573](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/573))

## 2.0.0-beta.3 (May 5, 2023)

High level enhancements

- [UI Enhancement] Updated left doc panel styling ([#557](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/557))
- Improve support for additional properties, cleanup nested <li>, support SchemaItem children ([#563](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/563))
- Upgrade demo to 2.4.0 and update supported range in plugin and theme ([#554](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/554))
- [UI Enhancement] Enable Expand button for Response ([#553](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/553))
- [UI Enhancement] Request form validation and updated styling ([#530](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/530))
- [UI Enhancement] Response Examples: Updated styling and support for multiple language variants ([#542](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/542))
- [UI Enhancement] Add expand button to CodeBlock ([#537](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/537))
- [Enhancement] Add support for rendering vendor extensions ([#527](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/527))

Other enhancements and bug fixes

- [UI Enhancement] ApiDemoPanel: Expand modal cleanup ([#566](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/566))
- Add more debug info to resolveJsonRefs ([#560](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/560))
- [UI Enhancement] Restyle schema property labels ([#534](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/534))
- Restyle details markers ([#540](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/540))
- Remove PWA ([#548](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/548))
- Upgrade redocly-core and json-schema-ref-parser ([#551](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/551))
- [UI Enhancement] Move CodeTabs above Request ([#533](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/533))
- [UI Enhancement] Move authorization card to ApiItem ([#531](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/531))
- Update bash/curl logo and refactor how logo width/height are defined ([#525](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/525))
- [Cleanup] Optimize theme typescript build ([#524](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/524))
- Point test and include to lib dir ([#521](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/521))
- [Bug] Narrow SASS loader rules to avoid conflicts with docusaurus-plugin-sass ([#519](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/519))

## 2.0.0-beta.2 (Mar 20, 2023)

High level enhancements

- Added support for powershell
- Added `categorySourceLink` "auto" option
- Restyled tree lines to match toc-border-color

Other enhancements and bug fixes

- Add powershell styles
- Remove old styles.css
- [Enhancement] Add support for powershell ([#507](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/507))
- Resolve conflicts
- Bump webpack from 5.75.0 to 5.76.0 ([#498](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/498))
- Breaking: Default categoryLinkSource to none, add `auto` option ([#495](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/495))
- Hide details marker ([#497](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/497))
- Set ignoreAdditionalProperties back to true ([#493](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/493))
- [UI Enhancement] Restyle tree lines ([#489](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/489))
- Update banner and badges

## 2.0.0-beta.1 (Mar 10, 2023)

High level enhancements

- Added sass loader to theme webpack config

Other enhancements and bug fixes

- Checkout v2.0.0 instead of main ([#486](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/486))
- Add sass loader to theme webpack config ([#484](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/484))
- Add canary support to v2 ([#485](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/485))

## 2.0.0-beta.0 (Mar 9, 2023)

High level enhancements

- Add support for Docusaurus 2.3.0 ([#471](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/471))
- [UI Enhancement] Move MethodEndpoint from ApiDemoPanel to left doc panel ([#429](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/429))
- [UI Enhancement] Migration to SCSS and BEM-style convention for theme components ([#450](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/450))
- [UI Enhancement] Include status code tabs in Response card ([#476](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/476))

Other enhancements and bug fixes

- Split beta release into separate script/workflow ([#480](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/480))
- Add bold, svg and ensure parity between opening/closing regex ([#479](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/479))
- Relax if statement ([#477](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/477))
- Add v2.0.0 branch to release workflows ([#475](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/475))

## 1.6.1 (Feb 28, 2023)

High level enhancements

- Add support for rendering additionalProperties schemas ([#465](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/465))
- Add response status class name to response tab item ([#461](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/461))
- Update usage docs ([#463](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/463))
- Allow "none" option for categoryLinkSource ([#462](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/462))
- Add code, thead and tbody to greaterThan regex ([#459](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/459))

Other enhancements and bug fixes

- Eval guard value as double not ([#468](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/468))
- Remove code tab test styling ([#469](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/469))

## 1.6.0 (Feb 24, 2023)

High level enhancements

- Add support for security vendor extensions ([#457](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/457))
- [Enhancement] Add option to hide send button ([#456](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/456))
- Lock supported docusaurus versions ([#449](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/449))
- Handle missing params/header schema ([#446](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/446))
- Apply docusaurus.io styles to demo ([#443](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/443))
- [FR] Added support for summary and description for param schema examples ([#406](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/406))

Other enhancements and bug fixes

- Avoid falling back to MOD label when rendering oneOf/anyOf and title not defined ([#455](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/455))
- Expand support for nullable objects and default to any for empty/unknown schemas ([#452](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/452))
- Fix security schemes ([#444](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/444))
- [bug] Use toString() utility to always convert example to string ([#442](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/442))
- Improve handling of non-string default values ([#436](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/436))
- Remove trailing slash in outputDir option if present ([#435](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/435))
- Fix: date-time examples should include time ([#427](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/427))
- Fix logo/darkLogo and colorMode synching ([#426](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/426))
- fix: fix logic that determines if an object property is required in response ([#424](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/424))
- Implement NodePolyfillPlugin in theme webpack config ([#422](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/422))
- revert `max-width` and `max-height` on code blocks in code tabs ([#417](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/417))
- Update sidebars.md ([#413](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/413))
- Clarify support for OpenAPI 3.0 ([#420](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/420))
- Add support for java and expand language variants ([#404](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/404))

## 1.5.2 (Feb 2, 2023)

High level enhancements

- Improved support for rendering items/arrays
- Fixed issue that prevented some schemas from fully-rendering ([#397](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/397))
- Added support for `nullable`

Other enhancements and bug fixes

- Cleanup API doc demos ([#400](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/400))
- [Bug] Support multiple same-level node types and improve items/array support ([#397](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/397))
- Bump ua-parser-js from 0.7.32 to 0.7.33 ([#395](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/395))
- Add support for nullable ([#393](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/393))
- Bump cookiejar from 2.1.3 to 2.1.4 ([#390](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/390))
- Update intro/README ([#384](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/384))
- Update a link in the credits ([#382](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/382))

## 1.5.1 (Jan 10, 2023)

High level enhancements

- Added support for x-webhooks extension
- Improvements to how Swagger 2.0 is upconverted to OpenAPI 3.0

Other enhancements and bug fixes

- [Bug] Refactor selective sanitization of > and < symbols in generated markdown descriptions ([#377](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/377))
- fix jsonSchemaMergeAllOf options in createRequestSchema ([#374](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/374))
- Add resolveInternal to swagger2openapi options ([#375](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/375))
- [Enhancement] Introduce support for webhooks extension ([#370](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/370))

## 1.5.0 (Dec 16, 2022)

High level enhancements

- Introduced proxy support
- Added support for rendering deprecated schema items/properties

Other enhancements and bug fixes

- Only create list of 2xx content types for request samples ([#365](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/365))
- [Enhancement] Add deprecated support to schema items ([#367](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/367))
- [Enhancement] Add proxy support ([#366](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/366))
- kebab case fix for info pages ([#363](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/363))
- Hide edit URL by default ([#364](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/364))
- Update index.ts ([#361](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/361))

## 1.4.7 (Dec 2, 2022)

High level enhancements

- Emergency patch to address regression bug introdudced by #351

Other enhancements and bug fixes

- Import markdown utils from lib ([#358](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/358))

## 1.4.6 (Dec 2, 2022)

High level enhancements

- Added support for swizzling `ApiItem` and `ApiDemoPanel` components!

Other enhancements and bug fixes

- Remove createProperties from items anyOneOf condition and add new condition for handling items.properties ([#356](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/356))
- [Enhancement] Allow whitespace in key/token/password input ([#354](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/354))
- [Bug] Respect readOnly/writeOnly when creating example from schema ([#353](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/353))
- [Bug] Import Body from @theme in makeRequest ([#352](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/352))
- [Experimental] Improve support for swizzling theme components ([#351](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/351))
- Bump loader-utils from 2.0.3 to 2.0.4 ([#346](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/346))

## 1.4.5 (Nov 15, 2022)

High level enhancements

- Bug fixes and polish
- Re-introduce missing `--openapi-input-background` variable to `styles.css`

Other enhancements and bug fixes

- [Bug] Add condition for handling arrays of discriminators ([#344](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/344))

## 1.4.4 (Nov 11, 2022)

High level enhancements

- Introduce Docusaurus v2.2.0 support

Other enhancements and bug fixes

- Include global tags and tag docs only if referenced by operation ([#340](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/340))
- [Bug] Handle double quotes in sidebar_label frontmatter ([#338](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/338))
- Fix error when allOf two refs ([#335](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/335))
- [Bug] Introduce Docusaurus v2.2.0 support ([#336](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/336))

## 1.4.3 (Nov 9, 2022)

High level enhancements

- Added support for Algolia DocSearch

Other enhancements and bug fixes

- Update posixPath to wrap path.join to fix backslash issue when buildi… ([#332](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/332))
- Add pointer events styling to Execute button for invalid requests ([#331](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/331))
- Add algolia config ([#328](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/328))

## 1.4.2 (Nov 4, 2022)

High level enhancements

- Bug fixes and polish

Other enhancements and bug fixes

- [Bug] Improve support for multiline descriptions in frontmatter ([#325](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/325))
- Use ResizeObserver to conditionally render SchemaTabs arrows ([#322](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/322))
- Check if plugin is array before accessing first index ([#321](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/321))
- Use find instead of include to match tags ([#320](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/320))
- [Cleanup]: Remove "lorem ipsum" instances and boilerplate docs ([#318](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/318))

## 1.4.1 (Oct 27, 2022)

High level enhancements

- SEO Improvements

Other enhancements and bug fixes

- [Bug] Support SSR for ApiItem ([#314](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/314))

## 1.4.0 (Oct 26, 2022)

High level enhancements

- Support for downloading OpenAPI specification file

Other enhancements and bug fixes

- [Bug] Wrap API docs in BrowserOnly ([#310](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/310))
- Extend regex to ignore <= and >= ([#309](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/309))
- [Enhancement] Introduce support for downloading OpenAPI spec ([#307](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/307))
- Update package.json

## 1.3.2 (Oct 19, 2022)

High level enhancements

- Bug fixes

Other enhancements and bug fixes

- [Bug] Use endsWith to match docsPluginId to preset ([#305](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/305))
- Wait for component to mount before calling setStringRawBody ([#304](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/304))

## 1.3.1 (Oct 18, 2022)

High level enhancements

- Various bug fixes and polish.

Other enhancements and bug fixes

- Disable warning when loading specs from directory ([#302](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/302))
- [Bug] Implement selective escape for sanitizing titles and descriptions ([#301](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/301))
- Return example if present when generating from schema ([#300](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/300))

## 1.3.0 (Oct 14, 2022)

High level enhancements

- [FR] Sync Content-Type/Accept with Request/Response ([#218](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/218))
- Generate API docs on build ([#290](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/290))
- [Enhancement] Add support for request examples ([#293](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/293))
- Add support for common params ([#292](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/292))

Other enhancements and bug fixes

- Switch from nowrap to pre ([#294](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/294))
- Update docs ([#288](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/288))

## 1.2.2 (Sep 30, 2022)

High level enhancements

- [Experimental] Move server input to request card ([#286](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/286))
- Manually bump to v1.2.1
- [Enhancement] Add support for rendering example `summary` as description ([#285](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/285))

## 1.2.1 (Sep 27, 2022)

High level enhancements

- Decrease opacity and for non-active schema/response tabs ([#281](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/281))

## 1.2.0 (Sep 21, 2022)

High level enhancements

- Re-introduced ability to send API request from browser.

Other enhancements and bug fixes

- Ensure docPath corresponds to docsPluginId when pluginId is passed ([#277](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/277))
- Upgrade lerna
- Allow grouping by operation tag if global tag not defined ([#276](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/276))
- Throw exception when operationId and summary not defined ([#274](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/274))
- [Enhancement] Set title in mustache templates ([#273](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/273))
- Check for mapping object before attempting to resolve discriminators ([#269](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/269))
- Handle both items and non-items schemas in renderDefaultValue ([#268](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/268))
- [Enhancement] Re-introduce ability to send API requests from browser ([#264](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/264))
- [Enhancement] Use operation description as frontmatter description ([#262](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/262))
- Upgrade postman-code-generators ([#261](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/261))

## 1.1.12 (Sep 12, 2022)

High level enhancements

- Relax docusaurus dependencies.

Other enhancements and bug fixes

- [Enhancement] Relax docusaurus dependencies and upgrade demo to v2.1.0 ([#258](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/258))
- Add documentation for languageTabs and request method labels. ([#256](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/256))
- Add Docusaurus version to demo footer. ([#255](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/255))
- Update docs

## 1.1.11 (Sep 8, 2022)

High level enhancements

- Added tooltip support to request option input fields.
- Added multi plugin instance support to CLI.

Other enhancements and bug fixes

- [Enhancement] Split placeholder by newline and add title for tooltip ([#252](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/252))
- [Bug] Delete writeOnly props instead of readOnly and ignore example if present ([#251](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/251))
- Upgrade lerna to 5.5.0 ([#250](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/250))
- Apply flex properties to schema tabs container ([#248](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/248))
- Add gtag
- Fix logic that determines if an object property is required ([#247](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/247))
- Bump terser from 5.14.1 to 5.15.0 ([#240](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/240))
- Bump terser from 5.12.1 to 5.15.0 in /demo ([#241](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/241))
- [Experimental] Adds multi-instance support to plugin CLI ([#244](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/244))
- Add combine dependabot workflow ([#242](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/242))
- Fix missing array opening bracket. ([#238](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/238))
- [Bug] Fix support for markdown template ([#239](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/239))

## 1.1.10 (Sep 2, 2022)

High level enhancements

- Improve CodeTabs and languageTabs support.

Other enhancements and bug fixes

- [Enhancement] Expand supported CodeTab languages ([#235](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/235))

## 1.1.9 (Aug 30, 2022)

High level enhancements

- Introduced PWA support to demo/doc site.
- Improvements to how request/response schemas used to create examples.

Other enhancements and bug fixes

- [Bug] Ignore additional props in mergeAllOf ([#228](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/228))
- [Bug] Various fixes to how request and response schemas are handled ([#224](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/224))
- [Experimental] Introduce PWA support ([#216](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/216))

## 1.1.8 (Aug 17, 2022)

High level enhancements

- Bug fixes.

Other enhancements and bug fixes

- Fix typo TabTtem -> TabItem ([#212](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/212))

## 1.1.7 (Aug 15, 2022)

High level enhancements

- Improved consistency of code block styling.

Other enhancements and bug fixes

- Use CodeBlock to render code fences ([#210](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/210))

## 1.1.6 (Aug 12, 2022)

High level enhancements

- Polish and bug fixes.

Other enhancements and bug fixes

- [Bug] Improve handling of response schemas and examples ([#208](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/208))

## 1.1.5 (Aug 11, 2022)

High level enhancements

- Expanded support for response examples.
- Added support for `readOnly` and `writeOnly`.
- Now retains natural tag order in OAS when grouping by tag.
- Expanded support for MIME types.

Other enhancements and bug fixes

- [Enhancement] Add support for single response example ([#206](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/206))
- [Enhancement] Respect readOnly/writeOnly and improve body sample ([#203](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/203))
- [Bug] Ensure operation tags match global tags before building sidebar ([#202](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/202))
- [Enhancement] Apply sorting to tags/sidebar categories ([#200](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/200))
- [Bug] Ensure required label is consistently applied ([#198](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/198))
- [Enhancement] Expand support for MIME types ([#195](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/195))

## 1.1.4 (Aug 4, 2022)

Other enhancements and bug fixes

- [Enhancement] Add support for rendering default value ([#189](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/189))

## 1.1.3 (Aug 2, 2022)

High level enhancements

- Upgraded to Docusaurus v2.0.1
- Refactored qualifiers to improve readability
- Added support for response headers
- Added support for x-logo and x-dark-logo extensions
- Added support for discriminators
- Added support for response status code examples

Other enhancements and bug fixes

- [Bug] Improve handling of schema.items qualifiers ([#186](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/186))
- Upgrade to Docusaurus v2.0.1 ([#185](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/185))
- [FR] Support for response status code examples ([#176](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/176))
- [Enhancement] Add support for x-logo and x-dark-logo extensions ([#184](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/184))
- [Bug] Fix createPostmanCollection method where a copy of openapiData is generated ([#183](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/183))
- [Enhancement] Refactor qualifiers to improve readability ([#181](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/181))
- [Bug] Use basePath in place of slug to avoid duplicate routes ([#173](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/173))
- [Enhancement] Add support for discriminators ([#174](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/174))
- Add support for response headers ([#171](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/171))

## 1.1.2 (Jul 21, 2022)

High level enhancements

- Rename Endpoint to Base URL.
- Display Base URL form field even if only one URL option is available to select.
- Default `baseId` to `operationId` instead of `summary` to avoid duplicate routes.

Other enhancements and bug fixes

- [Bug] Use copy of openapiData to generate postman collection ([#167](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/167))

## 1.1.1 (Jul 20, 2022)

High level enhancements

- Upgrade to docusaurus 2.0.0-rc.1

Other enhancements and bug fixes

- Upgrade to docusaurus 2.0.0-rc.1 ([#164](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/164))

## 1.1.0 (Jul 19, 2022)

High level enhancements

- Refactor `createSchemaDetails.ts` to improve support for `anyOf`, `oneOf`, and `allOf` schemas ([#160](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/160))
- [Enhancement] Improve support for circular $ref pointers ([#154](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/154))
- [Upgrade] Docusaurus Beta 22 support ([#155](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/155))

Other enhancements and bug fixes

- Check for basePath before defining intro and category link doc ids ([#159](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/159))
- [Enhancement] Integrate ReDoc OpenAPIParser ([#148](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/148))
- [FR] ApiDemoPanel (a11y): Improve keyboard tab support ([#149](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/149))
- Add await to resolveJsonRefs ([#147](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/147))
- [Enhancement] Add oneOf and anyOf support ([#139](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/139))
- Add sidebar and versioning docs ([#137](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/137))

## 1.0.6 (Jun 15, 2022)

High level enhancements

- Rename `docPluginId` option to `docsPluginId`.
- Ensure unique category link for versioned docs when `groupTagsBy` is set to "tag".
- Introduce lower-level `json-schema-ref-parser` for handling non-OpenAPI-compliant `$ref` pointers.

Other enhancements and bug fixes

- Increase dereference timeout ([#135](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/135))
- [Bug] Re-introduce json-schema-ref-parser ([#134](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/134))

## 1.0.5 (Jun 14, 2022)

High level enhancements

- Extended Docusaurus syntax handling to code samples.
- Implemented CodeTab choice synching for code samples.
- Cleanup XML body editing.

Other enhancements and bug fixes

- [Experimental] Code block/editor optimizations ([#132](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/132))

## 1.0.4 (Jun 10, 2022)

High level enhancements

- Converted demo site to official documentation site.
- Added support for generating versioned OpenAPI docs.

Other enhancements and bug fixes

- [Enhancement] Use `docPluginId` to derive `routeBasePath` and `path` ([#127](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/127))
- [Enhancement] Add route base path support ([#126](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/126))
- Re-gen versioned petstore docs
- [Enhancement] Add versioning support to OpenAPI docs plugin ([#125](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/125))
- [FR] OpenApi Docs: Expand details by 1L for Desktop ([#122](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/122))
- [Enhancement] Use plugin-content-docs path when generating sidebar doc items ([#124](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/124))
- Update README.md and documentation

## 1.0.3 (Jun 3, 2022)

High level enhancements

- Upgrade to Docusaurus 2.0.0-beta.21 ([#116](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/116))
- Add support for URL specPath ([#120](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/120))
- [Enhancement] Implement new OpenAPI parser ([#118](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/118))
- [Experimental] Info Docs: Added Authentication section with support for Security Schemes ([#110](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/110))
- [Enhancement] Use docs with embedded links as category link ([#114](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/114))

Other enhancements and bug fixes

- Update README.md
- Add try/catch to createExample ([#115](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/115))
- [Bug] Reinstate support for untagged paths ([#107](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/107))
- [Polish] Add support for head method and badge ([#105](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/105))
- [Polish] Update demo ([#104](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/104))

## 1.0.2 (May 23, 2022)

High level enhancements

- Added support for defining `categoryLinkSource` when grouping paths by tag
- Extend support for additional `SecuritySchemes`

Other enhancements and bug fixes

- Add categoryLinkSource to usage ([#101](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/101))
- [Bug] Refactor categoryLinkSource option and usage ([#100](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/100))
- Add extra conditions to check for undefined info properties ([#98](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/98))
- [Enhancement] Improve category link support when grouping by tags ([#97](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/97))
- [FR] Additional supported fields for index.api.mdx ([#96](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/96))
- [FR] Added security schemes support for SecuritySchemes component ([#93](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/93))
- [Bug] Add missing openapi code colors ([#87](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/87))
- Add conditions for empty body or body content ([#86](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/86))
- Add support for canary releases ([#85](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/85))
- [Theme]: Fix @theme/Tabs namespace collision ([#84](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/84))
- [Polish] Cleanup @ts-ignore usage throughout project ([#80](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/80))

## 1.0.1 (May 4, 2022)

High level enhancements

- Pin Docusaurus to v2.0.0-beta.18
- Adopt strategy of pinning Docusaurus version until viable upgrade path exists

Other enhancements and bug fixes

- [Fix Breaking Change] Pin to docusaurus 2.0.0-beta.18 ([#76](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/76))
- Add keywords and update git URL ([#74](https://github.com/PaloAltoNetworks/docusaurus-openapi-docs/pull/74))
- Switch from panw-main to main

## 1.0.0 (May 3, 2022)

High level enhancements

- Update README, LICENSE, and other supporting documentation
- Remove @paloaltonetworks scope from package name
- Rename main repository and packages to:
  - Repository: `docusaurus-openapi-docs`
  - Plugin: `docusaurus-plugin-openapi-docs`
  - Theme: `docusaurus-theme-openapi-docs`

## 18.0.0-beta.2 (Apr 26, 2022)

High level enhancements

- Upgrade to Docusaurus 2.0.0-beta.18
- Remove docusaurus-template-openapi and create-docusaurus-openapi

> Note that template moved to it's own [GitHub repository](https://github.com/PaloAltoNetworks/docusaurus-template-openapi-docs)

## 18.0.0-beta.1 (Apr 25, 2022)

💥 Breaking Changes

- [New Feature]: Extend CLI to support generating API docs ([#55](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/55))

High level enhancements

- [Enhancement]: Wrap `DocItem` for `ApiItem` ([#60](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/60))
- [Cleanup]: Remove unused code ([#57](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/57))

Other enhancements and bug fixes

- Merge pull request #60 from PaloAltoNetworks/update-ApiItem
- fix page width
- Update package.json
- Merge pull request #52 from PaloAltoNetworks/api-demo-panel-styling
- Add important flag to openapi-card-background-color
- Update openapi variables
- Merge branch 'panw-main' of https://github.com/PaloAltoNetworks/docusaurus-openapi into api-demo-panel-styling
- [Workaround]: Ensure info/index doc is first item in sidebar ([#51](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/51))
- Add background styling to demo panel
- Merge pull request #50 from PaloAltoNetworks/editor-cleanup
- Revert light bright styling
- Define openapi-required css variable
- Remove useMonaco hook and import Monaco type
- Remove console log
- Fix mustache template ([#49](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/49))
- [Bug Fix]: CORS Issue - Monaco editor ([#48](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/48))
- [Experimental] Enable prev/next for beforeApiDocs items ([#45](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/45))

## 17.0.9 (Apr 4, 2022)

High level enhancements

- Move over necessary TS modules and types for `SchemaItem` and `ParamsItem` components

Bug fixes

- Fix Babel-loader import warnings ([#42](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/42))

## 17.0.8 (Mar 31, 2022)

High level enhancements

- Refactor `createSchemaDetails` as theme component
- Refactor `createParamsDetails` as theme component
- Reduce overall MDX file sizes in final bundle
- Add/improve support for handling `allOf` schema type

Other enhancements and bug fixes

- Improvements/fixes to `allOf` schema support ([#40](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/40))
- Merge pull request #39 from PaloAltoNetworks/schema-component
- Cleanup unnecessary divs and indentation
- Add margin-bottom after each params type
- Remove param item margin-top
- Use react-markdown for descriptions
- Remove react-markdown from plugin package.json
- Use children props for details in SchemaItem
- Fix imports
- Add react-markdown to theme-openapi dependencies
- Add react-markdown
- Fix linting issues
- Readd createDetails for collapsible content
- Import util functions from @paloaltonetworks
- Merge branch 'panw-main' of https://github.com/PaloAltoNetworks/docusaurus-openapi into schema-component
- Remove margin-left from schemaDescription and schemaQualifierMessage
- Remove empty line
- Remove unused listStyle object
- Add SchemaItem styling
- Create SchemaItem component
- Update ParamsItem styling
- Remove unused import
- Import SchemaItem component into createApiPageMD
- Use SchemaItem component in createSchemaDetails
- Remove escape func for examples
- Organize imports
- Remove unused imports
- Add styling to ParamsItem component
- Import ParamsItem component into createApiPageMD
- Create ParamsItem component
- Remove statically created elements from createParamsDetails

## 17.0.7 (Mar 25, 2022)

High level enhancements

- Switch to forked versions of postman dependencies to reduce bundle size.

Other enhancements and bug fixes

- [Experimental] Switch to forked postman packages ([#36](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/36))
- Remove unnecessary custom styles ([#35](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/35))

## 17.0.6 (Mar 23, 2022)

High level enhancements

- Switch to @paloaltonetworks/postman-code-generators

Other enhancements and bug fixes

- Switch to @paloaltonetworks/postman-code-generators ([#33](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/33))

## 17.0.5 (Mar 21, 2022)

High level enhancements

- Convert patch-package to full dependency.

## 17.0.4 (Mar 21, 2022)

High level enhancements

- Nohoist `postman-collection` and `postman-code-generators` to support package-level patching.
- Add schema guidelines to improve readability.
- Improve responsiveness.

Other enhancements and bug fixes

- Add patch-package to standalone packages ([#29](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/29))
- Add guidelines to collapsible schemas ([#27](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/27))
- Merge pull request #26 from PaloAltoNetworks/response-tweaks-v2
- Update tabs css
- Revert to original ApiPage media query
- Responsiveness tweaks ([#25](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/25))
- Manually bump to 17.0.3 ([#24](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/24))
- Merge pull request #23 from PaloAltoNetworks/ui-cleanup
- Increase cypress viewport size
- Hide ApiItem doc pagination on mobile
- Pass down previous and next props to ApiDemoPanel from ApiItem
- Import DocPaginator into ApiDemoPanel
- Adjust responseTabsContainer width
- Adjust apiSidebarContainer media query

## 17.0.3 (Mar 16, 2022)

High level enhancements

- Added support for frontloading docs ([#20](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/20))
- Optimize webpack bundle size ([#16](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/16))

Other enhancements and bug fixes

- Added workflow for Firebase deployment
- Minor fixes to Tabs component
- Minor fixes to schema indentation

## 17.0.2 (Mar 9, 2022)

Bug fixes

- Merge pull request #13 from PaloAltoNetworks/refactor-tabs
- Update schema indentation
- Refactor response tab dot styling

## 17.0.1 (Mar 7, 2022)

High level enhancements

- Allow GitHub Actions to publish to npm
- Minor fix to status code Tabs component

Other enhancements and bug fixes

- Tabs: Fix Arrow Rendering ([#11](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/11))
- Update validate.yaml
- Update workflows ([#10](https://github.com/PaloAltoNetworks/docusaurus-openapi/pull/10))

## 17.0.0 (Mar 7, 2022)

High level enhancements

- Support for Docusuaurs 2.0.0-beta.17!
- New collapsible schema component (replaces tables)
- New Tabs component for status code responses

Bug fixes and such

- Set max-width for schema component
- Disable exhaustive-deps eslint
- Fix infinite render in ParamOptions
- Upgrade `openapi-to-postmanv2` to latest release (3.0.0)
- Disable `schemaFaker`
- Remove `operationId` from ApiItem
- Change ApiItem title to h2
- Use colored badge for method
- Update cypress tests
- Update sidebars tests

## 15.0.1 (Feb 25, 2022)

Bug fixes

- Fixed type definitions for `showManualAuthentication` and `showExecuteButton` in ApiDemoPanel component

## 15.0.0 (Feb 25, 2022)

First release of @paloaltonetworks/docusaurus-openapi

High level enhancements

- Support for Docusaurus 2.0.0-beta.15
- Use details component for status code response tables
- Adds options to hide Execute button and auth input field

## 0.5.0 (Jan 9, 2022)

High level enhancements

- All theme components are now TypeScript 🎉

Other enhancements and bug fixes

- Fix small theme regression ([#151](https://github.com/cloud-annotations/docusaurus-openapi/pull/151))
- Clear request body when empty ([#147](https://github.com/cloud-annotations/docusaurus-openapi/pull/147))
- Fix code editor background color bug ([#146](https://github.com/cloud-annotations/docusaurus-openapi/pull/146))
- Update theme components to TypeScript ([#130](https://github.com/cloud-annotations/docusaurus-openapi/pull/130))

## 0.4.2 (Dec 30, 2021)

Enhancements and bug fixes

- Update package metadata ([#131](https://github.com/cloud-annotations/docusaurus-openapi/pull/131))
- Fix mobile css bug ([#129](https://github.com/cloud-annotations/docusaurus-openapi/pull/129))

## 0.4.1 (Dec 28, 2021)

Enhancements and bug fixes

- Add `create` command ([#126](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/126))
- Update demo ([#124](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/124))
- Update README.md ([#123](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/123))
- Add README badges ([#122](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/122))

## 0.4.0 (Dec 23, 2021)

High level enhancements

- Docusaurus beta.14 support

  ```js
  // Be sure to update @docusaurus/core:
  "dependencies": {
    "@docusaurus/core": "2.0.0-beta.14",
    // ...
  }
  ```

- With the release of Docusaurus beta.14 (Thanks @slorber!), we can now support configuration of `webpack-dev-server`'s proxy via our `docusaurus-plugin-proxy` plugin.

  This can be useful when you have a separate API backend development server and you want to send API requests on the same domain.

  With the following, a request to `/api/users` will now proxy the request to `http://localhost:3001/api/users`:

  ```js
  // docusaurus.config.js

  const config = {
    plugins: [["docusaurus-plugin-proxy", { "/api": "http://localhost:3001" }]],
    // ...
  };
  ```

  To proxy `/api/users` to `http://localhost:3001/users`, the path can be rewritten:

  ```js
  // docusaurus.config.js

  const config = {
    plugins: [
      [
        "docusaurus-plugin-proxy",
        {
          "/api": {
            target: "http://localhost:3001",
            pathRewrite: { "^/api": "" },
          },
        },
      ],
    ],
    // ...
  };
  ```

  For more config options, see [devServer.proxy](https://webpack.js.org/configuration/dev-server/#devserverproxy).

- Better yarn 3 support

Other enhancements and bug fixes

- Bump to beta 14 and fix proxy plugin ([#120](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/120))
- Fix dependency resolutions ([#119](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/119))

## 0.3.1 (Dec 21, 2021)

High level enhancements

- Added support for more schema qualifiers:

  ```
  - maxLength
  - minLength
  - maximum
  - minumum
  - exclusiveMaximum
  - exclusiveMinimum
  - pattern
  ```

  Example:

  ```yaml
  slug:
    type: string
    description: The human-readable, unique identifier, used to identify the document.
    minLength: 1
    maxLength: 40
    pattern: "^[a-zA-Z0-9_-]*$"
  ```

  Displays:
  <table><tbody><tr><td>

  `slug` string

  **Possible values:** 1 ≤ length ≤ 40, Value must match regular expression `^[a-zA-Z0-9_-]*$`

  The human-readable, unique identifier, used to identify the document.

  </td></tr></tbody></table>

Other enhancements and bug fixes

- Add additional schema qualifiers ([#112](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/112))
- Sidebar generation refactor ([#111](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/111))
- Add recursive folder structure reading & labeling support ([#107](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/107))
- Add experimental support for loading a multiple OpenAPI definitions ([#103](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/103))
- Add sidebar item classname for method ([#104](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/104))
- Fix schema name bug with allOf ([#102](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/102))

## 0.3.0 (Dec 16, 2021)

High level enhancements

- Docusaurus beta.13 support (Thanks @Josh-Cena!)

  ```js
  // Be sure to update @docusaurus/core:
  "dependencies": {
    "@docusaurus/core": "2.0.0-beta.13",
    // ...
  }
  ```

- The OpenAPI `info` stanza will now generate an "Introduction" page

  ```yaml
  openapi: 3.0.3
  info:
    title: Swagger Petstore
    version: 1.0.0
    description: |
      This is a sample server Petstore server.
      You can find out more about Swagger at
      [http://swagger.io](http://swagger.io) or on [irc.freenode.net, #swagger](http://swagger.io/irc/).
      For this sample, you can use the api key `special-key` to test the authorization filters.
  ```

- Request bodies will now render JSON Schema with the use of `allOf` keywords

  ```yaml
  requestBody:
    content:
      description: Example request
      application/json:
        schema:
          allOf:
            - $ref: "#/components/schema/Example1"
            - $ref: "#/components/schema/Example2"
  ```

- Enum options will now be displayed in schema tables
  <table>
  <tbody>
  <tr>
  <td>

  `status` string

  Enum: `"available"`, `"pending"`, `"sold"`

  Pet status in the store

  </td>
  </tr>
  </tbody>
  </table>

Other enhancements and bug fixes

- Initial proxy code ([#97](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/97))
- Add support for an introduction page ([#94](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/94))
- Add `allOf` JSON schema support ([#96](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/96))
- Display enum values in tables ([#93](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/93))
- Initial plugin refactor ([#86](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/86))
- Upgrade to Docusaurus beta.13 ([#88](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/88))

## 0.2.3 (Dec 11, 2021)

Enhancements and bug fixes

- Add case-insensitive security scheme support ([#83](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/83))
- Add CodeSandbox CI ([#77](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/77))

## 0.2.2 (Dec 6, 2021)

Fix broken package

## 0.2.1 (Dec 5, 2021)

High level enhancements

- The demo panel now allows you to choose the security scheme from a dropdown that is populated by the OpenAPI definition (only showing the dropdown if more than one is listed)
- Adds support for using multiple auth modes simultaneously (Eg: `(BearerAuth) OR (ApiKeyAuth AND BasicAuth)`)
- Adds an `authPersistence` option to `themeConfig.api`. Defaults to `"localStorage"`, can be set to `false` to disable or `sessionStorage` to only persist while the window is open.

Other enhancements and bug fixes

- Add better auth support ([#74](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/74))

## 0.2.0 (Dec 4, 2021)

### 💥 Breaking Changes

The plugin option `openapiPath` has been renamed to `path` and no longer needs to be wrapped in `require.resolve`.

As recomended my the [Docusaurus documentation](https://docusaurus.io/docs/presets), the plugin `docusaurus-plugin-api` has been properly split into 3 packages:

- `docusaurus-preset-api`
- `docusaurus-plugin-api`
- `docusaurus-theme-api`

The package `docusaurus-plugin-api` will no longer work on it's own without `docusaurus-theme-api`. Instead, the preset `docusaurus-preset-api` can be used on it's own and act as a drop-in replacement for `@docusaurus/preset-classic`.

Example usage:

```diff
// docusaurus.config.js

const config = {
-  plugins: [
-    [
-      "docusaurus-plugin-openapi",
-      {
-        openapiPath: require.resolve("./examples/openapi.json"),
-      },
-    ],
-  ],

  presets: [
    [
-      "@docusaurus/preset-classic",
+      "docusaurus-preset-openapi",
      {
+        api: {
+          path: "examples/openapi.json",
+        }
        docs: {
          // doc options ...
        },
        blog: {
         // blog options ...
        },
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
      },
    ],
  ],
}
```

Other enhancements and bug fixes

- Fix multi plugin bug ([#69](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/69))
- Add yaml support ([#68](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/68))
- Generate markdown for full page ([#65](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/65))
- Refactor plugin into separate packages ([#64](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/64))
- Update documentation ([#63](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/63))

## 0.1.1 (Nov 24, 2021)

Enhancements and bug fixes

- Fix missing status code description ([#61](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/61))
- Fix narrow tables style regression ([#55](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/55))

## 0.1.0 (Nov 4, 2021)

Enhancements and bug fixes

- Update project structure ([#52](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/52))
- Update plugin to support Docusaurus 2.0.0 beta ([#51](https://github.com/cloud-annotations/docusaurus-plugin-openapi/pull/51))
