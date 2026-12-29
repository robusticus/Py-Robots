// Require acceptance of the current agreement when creating an account.
const EULA_VERSION = '2026-12-29-v2'
const acceptsEula = (input) =>
    input.ageConfirmed === true && input.eulaAccepted === true && input.eulaVersion === EULA_VERSION
module.exports = { EULA_VERSION, acceptsEula }
