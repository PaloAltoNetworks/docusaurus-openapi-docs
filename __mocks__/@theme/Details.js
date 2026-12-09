/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

// Stub for the Docusaurus classic Details, which is not in this theme's src.
// eslint-disable-next-line import/no-extraneous-dependencies -- Provided by the workspace.
const React = require("react");

function Details({ summary, children, className, open }) {
  return React.createElement(
    "details",
    { className, open, "data-collapsed": !open },
    summary,
    children
  );
}

module.exports = { __esModule: true, default: Details };
