# Security policy

Please report suspected vulnerabilities privately. On GitHub, open the
repository's **Security** tab and choose **Report a vulnerability**. If the
option is unavailable, use the Py-Robots support form to request a private
contact channel. Keep sensitive details out of the initial message.

Include the affected revision, environment, expected behavior, observed
impact and a minimal reproduction using synthetic data. Remove credentials,
private robot strategies, recovery links, student keys and personal details.
Do not post reports in public issues or pull requests.

Test on a local instance you control. Avoid testing against the hosted
service or other players' accounts. The SDK is intended for trusted code.
Keep server-side execution in the Linux sandbox.

Security fixes target the current main branch. If you accidentally publish
a credential, revoke or rotate it immediately and notify the maintainer.
Removing a file from a later commit leaves earlier copies accessible.
