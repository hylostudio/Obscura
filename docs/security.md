# Configuration and security

Server options: brand (display name), policy (training=true, search=false, personal=true, downloaders=true, robotsOnly=true), extraAgents (literal user-agent substrings), excludedPaths (exact paths or subtree prefixes). Google-Extended and Applebot-Extended are robots-only tokens, not independent HTTP crawler identities. Lists are illustrative and require maintenance. Ordinary Googlebot and Discordbot are not blocked by default; their UA is not proof of identity. Never use an exclusion as authentication.

Browser options: canonical (absolute HTTP/S URL), allowedHosts (hostnames), allowSubdomains (false), redirectCopies (false), preventSave (true), message, background, color, duration (2500 ms), font. Localhost is allowed. Enable redirectCopies only after configuring all legitimate domains; it drops query strings and fragments to avoid forwarding secrets. It is not a domain ownership check. No devtools blocking or tracking is included.

Cloudflare: enable training crawler blocking, add custom rules for downloader signatures, use managed challenges for suspicious traffic and rate limits on exact public endpoints. Avoid challenging verified preview bots or authenticated integrations. Do not cache 403 responses; avoid caching personalized HTML. Restrict direct origin access where practical. Do not block all traffic based on a missing user agent without testing.

TDM: headers and robots directives communicate preferences; noai/noimageai are nonstandard. Publish an accurate rights reservation in your terms, subject to legal exceptions and third-party licenses. Do not claim rights over dependencies or user content you do not own.

Testing: use curl -i -A GPTBot https://example.com/ (403), repeat with Discordbot/2.0 (normal origin response), check robots.txt and test Ctrl+S/Cmd+S. Test OAuth, assets, staging and normal browser navigation. A downloader that impersonates a browser may still succeed.
