package com.houzscentury.shell;

import java.net.URI;
import java.net.URISyntaxException;

/**
 * Which tapped link may be loaded in the app. The app's activity can be handed any address by any
 * other app, so the manifest's filter is not enough. The same rules as shellLink in
 * shared/SceneDelegate.swift. Copied into each app by shared/sync.mjs.
 */
public final class Links {

    private Links() {}

    /** The address to load, rebuilt from its parts, or null when it is not one of this app's pages. */
    public static String accept(String text, String host, String[] paths) {
        if (text == null || text.length() > 4000 || text.indexOf('\\') >= 0) return null;
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c <= 0x20 || c >= 0x7f) return null;
        }
        URI uri;
        try {
            uri = new URI(text);
        } catch (URISyntaxException e) {
            return null;
        }
        String authority = uri.getRawAuthority();
        if (!"https".equalsIgnoreCase(uri.getScheme()) || authority == null) return null;
        // The whole authority: no user name, no other port, no look-alike.
        if (!authority.equalsIgnoreCase(host) && !authority.equalsIgnoreCase(host + ":443")) return null;
        String path = uri.getRawPath() == null || uri.getRawPath().isEmpty() ? "/" : uri.getRawPath();
        String lower = path.toLowerCase(java.util.Locale.ROOT);
        for (String hidden : new String[] { "//", "%2e", "%2f", "%5c", "%00" }) {
            if (lower.contains(hidden)) return null;
        }
        for (String segment : path.split("/", -1)) {
            if (segment.equals(".") || segment.equals("..")) return null;
        }
        boolean ours = false;
        for (String p : paths) {
            ours |= p.isEmpty() ? path.equals("/") : path.equals("/" + p) || path.startsWith("/" + p + "/");
        }
        if (!ours) return null;
        String out = "https://" + host + path;
        if (uri.getRawQuery() != null) out += "?" + uri.getRawQuery();
        if (uri.getRawFragment() != null) out += "#" + uri.getRawFragment();
        return out;
    }
}
