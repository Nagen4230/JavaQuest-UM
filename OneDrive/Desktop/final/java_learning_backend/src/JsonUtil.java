public class JsonUtil {
    public static String escape(String value) {
        if (value == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '\\': sb.append("\\\\"); break;
                case '"':  sb.append("\\\""); break;
                case '\n': sb.append("\\n"); break;
                case '\r': sb.append("\\r"); break;
                case '\t': sb.append("\\t"); break;
                default:
                    if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
                    else sb.append(c);
            }
        }
        return sb.toString();
    }

    /** Decodes a JSON string whose opening quote is at index openQuote. */
    public static String readStringAt(String json, int openQuote) {
        StringBuilder out = new StringBuilder();
        for (int i = openQuote + 1; i < json.length(); i++) {
            char c = json.charAt(i);
            if (c == '"') break;
            if (c == '\\' && i + 1 < json.length()) {
                char n = json.charAt(++i);
                switch (n) {
                    case 'n': out.append('\n'); break;
                    case 'r': out.append('\r'); break;
                    case 't': out.append('\t'); break;
                    case 'b': out.append('\b'); break;
                    case 'f': out.append('\f'); break;
                    case 'u':
                        if (i + 4 < json.length()) {
                            try {
                                out.append((char) Integer.parseInt(json.substring(i + 1, i + 5), 16));
                                i += 4;
                            } catch (NumberFormatException e) { out.append('u'); }
                        }
                        break;
                    default: out.append(n); // \" \\ \/
                }
            } else {
                out.append(c);
            }
        }
        return out.toString();
    }

    // Small request-body reader for the flat JSON objects used by this project.
    public static String getString(String json, String key) {
        if (json == null) return "";
        String marker = "\"" + key + "\"";
        int keyPos = json.indexOf(marker);
        if (keyPos < 0) return "";
        int colon = json.indexOf(':', keyPos + marker.length());
        if (colon < 0) return "";
        int start = colon + 1;
        while (start < json.length() && Character.isWhitespace(json.charAt(start))) start++;
        if (start >= json.length()) return "";
        if (json.charAt(start) == '"') return readStringAt(json, start);
        int end = start;
        while (end < json.length() && json.charAt(end) != ',' && json.charAt(end) != '}') end++;
        return json.substring(start, end).trim();
    }

    public static int getInt(String json, String key, int fallback) {
        try { return Integer.parseInt(getString(json, key)); }
        catch (Exception ex) { return fallback; }
    }
}
