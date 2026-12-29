export function address(raw) {
    try {
        const url=new URL(raw);
        if (!['https:','http:'].includes(url.protocol)) return '';
        return url.origin;
    } catch { return ''; }
}
