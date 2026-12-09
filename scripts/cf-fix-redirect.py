#!/usr/bin/env python3
"""
Cloudflare Apex Single-Hop Redirect Normalizer for nanded-city.in
Directly queries and configures the Cloudflare Zone to redirect:
  https://nanded-city.in/*  --> 301 --> https://www.nanded-city.in/$1/ (1 hop)
"""

import sys
import os
import json
import urllib.request
import urllib.error
import ssl

def run():
    api_token = os.environ.get("CLOUDFLARE_API_TOKEN")
    auth_email = os.environ.get("CLOUDFLARE_EMAIL")
    auth_key = os.environ.get("CLOUDFLARE_API_KEY")

    if not api_token and not (auth_email and auth_key):
        print("[-] Error: Cloudflare credentials not set.")
        print("Please run with:")
        print("  CLOUDFLARE_API_TOKEN='your_token' python3 scripts/cf-fix-redirect.py")
        print("OR:")
        print("  CLOUDFLARE_EMAIL='...' CLOUDFLARE_API_KEY='...' python3 scripts/cf-fix-redirect.py")
        sys.exit(1)

    headers = {"Content-Type": "application/json"}
    if api_token:
        headers["Authorization"] = f"Bearer {api_token}"
    else:
        headers["X-Auth-Email"] = auth_email
        headers["X-Auth-Key"] = auth_key

    ctx = ssl._create_unverified_context()

    def cf_api(endpoint, method="GET", data=None):
        url = f"https://api.cloudflare.com/client/v4{endpoint}"
        body = json.dumps(data).encode("utf-8") if data else None
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, context=ctx) as res:
                return json.loads(res.read().decode())
        except urllib.error.HTTPError as e:
            err = e.read().decode()
            print(f"[-] API Error {e.code} on {method} {endpoint}:\n{err}")
            return None

    # 1. Locate zone for nanded-city.in
    print("[*] Finding zone for nanded-city.in...")
    res = cf_api("/zones?name=nanded-city.in")
    if not res or not res.get("result"):
        print("[-] Zone 'nanded-city.in' not found in this Cloudflare account.")
        sys.exit(1)

    zone_id = res["result"][0]["id"]
    print(f"[+] Found Zone ID: {zone_id}")

    # 2. Inspect existing Page Rules
    print("[*] Checking Page Rules...")
    pr_res = cf_api(f"/zones/{zone_id}/pagerules")
    rule_updated = False

    if pr_res and pr_res.get("result"):
        for rule in pr_res["result"]:
            targets = [t.get("constraint", {}).get("value", "") for t in rule.get("targets", [])]
            for action in rule.get("actions", []):
                if action.get("id") == "forwarding_url":
                    forward_val = action.get("value", {}).get("url", "")
                    print(f"[*] Found Forwarding Rule: {targets} -> {forward_val}")
                    if "nanded-city.in" in forward_val and not forward_val.endswith("/"):
                        rule_id = rule["id"]
                        print(f"[*] Updating Page Rule {rule_id} to append trailing slash...")
                        new_url = forward_val + "/" if not forward_val.endswith("/") else forward_val
                        payload = {
                            "targets": rule["targets"],
                            "actions": [
                                {
                                    "id": "forwarding_url",
                                    "value": {
                                        "status_code": 301,
                                        "url": new_url
                                    }
                                }
                            ],
                            "priority": rule.get("priority", 1),
                            "status": "active"
                        }
                        update_res = cf_api(f"/zones/{zone_id}/pagerules/{rule_id}", method="PUT", data=payload)
                        if update_res and update_res.get("success"):
                            print(f"[+] Page Rule updated successfully to: {new_url}")
                            rule_updated = True

    # 3. Create or Update Dynamic Redirect Rules (Modern Cloudflare Ruleset)
    print("[*] Checking / Configuring Dynamic Redirect Ruleset...")
    ruleset_payload = {
        "rules": [
            {
                "expression": '(http.host eq "nanded-city.in" and not ends_with(http.request.uri.path, "/") and not http.request.uri.path contains ".")',
                "description": "Single-Hop Apex to www + Trailing Slash Canonical 301",
                "action": "redirect",
                "action_parameters": {
                    "from_value": {
                        "status_code": 301,
                        "target_url": {
                            "expression": 'concat("https://www.nanded-city.in", http.request.uri.path, "/")'
                        },
                        "preserve_query_string": True
                    }
                },
                "enabled": True
            },
            {
                "expression": '(http.host eq "nanded-city.in")',
                "description": "Single-Hop Apex to www Canonical 301 (Trailing Slash / Files)",
                "action": "redirect",
                "action_parameters": {
                    "from_value": {
                        "status_code": 301,
                        "target_url": {
                            "expression": 'concat("https://www.nanded-city.in", http.request.uri.path)'
                        },
                        "preserve_query_string": True
                    }
                },
                "enabled": True
            }
        ]
    }
    ruleset_res = cf_api(f"/zones/{zone_id}/rulesets/phases/http_request_dynamic_redirect/entrypoint", method="PUT", data=ruleset_payload)
    if ruleset_res and ruleset_res.get("success"):
        print("[+] Single-hop Dynamic Redirect Rule applied at Cloudflare Edge successfully!")
        rule_updated = True

    # 4. Purge Cache
    print("[*] Purging Cloudflare Edge Cache...")
    purge_res = cf_api(f"/zones/{zone_id}/purge_cache", method="POST", data={"purge_everything": True})
    if purge_res and purge_res.get("success"):
        print("[+] Cache purged successfully.")

    print("\n[✓] Cloudflare Edge Single-Hop Canonical Configuration Complete!")

if __name__ == "__main__":
    run()
