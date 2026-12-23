"""Opt-in metadata-only distribution for private Sileo artifacts."""
import json
import re
from urllib.parse import urlsplit


def load_policy(root):
    path = root / "invite-downloads.json"
    if not path.exists():
        return None
    policy = json.loads(path.read_text())
    if policy.get("enabled") is not True:
        return None
    endpoint = policy["provider"].rstrip("/") + "/"
    url = urlsplit(endpoint)
    if url.scheme != "https" or not url.hostname or url.username or url.query or url.fragment or url.path != "/":
        raise ValueError("provider must be an HTTPS origin")
    ids = policy["packages"]
    if not isinstance(ids, list) or not ids or len(ids) != len(set(ids)):
        raise ValueError("explicit non-empty restricted package IDs required")
    if any(not isinstance(p, str) or not re.fullmatch(r"[a-z0-9][a-z0-9+.-]+", p) for p in ids):
        raise ValueError("invalid restricted package ID")
    policy["provider"] = endpoint
    existing = root / "site" / "payment_endpoint"
    if existing.exists() and existing.read_text().strip().rstrip("/") != endpoint.rstrip("/"):
        raise ValueError("existing payment provider conflicts; do not replace it")
    return policy


def restricted_paragraphs(root, policy, parser, value, metadata, infos):
    rows = json.loads((root / policy["manifest"]).read_text())
    seen = set()
    found = set()
    result = []
    for row in rows:
        fields = parser(row["control"])
        package, version, arch = (value(fields, k) for k in ("Package", "Version", "Architecture"))
        if package not in policy["packages"] or not version or arch not in ("iphoneos-arm64", "iphoneos-arm64e"):
            raise ValueError("manifest package/version/architecture not allowed")
        identity = (package, version, arch)
        if identity in seen:
            raise ValueError("duplicate private artifact identity")
        seen.add(identity)
        found.add(package)
        hashes = row["hashes"]
        for key, length in (("MD5sum", 32), ("SHA1", 40), ("SHA256", 64), ("SHA512", 128)):
            if not re.fullmatch(r"[0-9a-f]{%d}" % length, hashes.get(key, "")):
                raise ValueError("invalid manifest digest")
        if not isinstance(row["size"], int) or row["size"] <= 0:
            raise ValueError("invalid artifact size")
        tags = []
        lines = []
        excluded = {"filename", "size", "md5sum", "sha1", "sha256", "sha512", "tag"}
        if package in infos:
            excluded |= {"name", "description", "author", "maintainer", "depiction", "sileodepiction", "icon"}
        for key, vals in fields:
            if key.lower() == "tag":
                tags.extend(t.strip() for t in vals[0].split(",") if t.strip())
            elif key.lower() not in excluded:
                lines.extend([f"{key}: {vals[0]}", *vals[1:]])
        if "cydia::commercial" not in tags:
            tags.append("cydia::commercial")
        lines.append("Tag: " + ", ".join(tags))
        if package in infos:
            info, folder = infos[package]
            lines.extend(metadata(info, (folder / "icon.png").is_file()))
        lines.extend([f"Filename: {policy['provider']}restricted/{hashes['SHA256']}.deb", f"Size: {row['size']}"])
        lines.extend(f"{key}: {val}" for key, val in hashes.items())
        result.append(("\n".join(lines), arch))
    if found != set(policy["packages"]):
        raise ValueError("every restricted package needs an artifact")
    return result
